import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateDailyEventsHTML } from "@/lib/email-templates"

export async function POST(request: NextRequest) {
  try {
    // Verify authorization
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      console.error("[v0] Unauthorized access attempt to send-daily-events")
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    console.log("[v0] Starting daily email job...")

    const supabase = await createClient()

    // Get all users with email notifications enabled
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, email, email_notifications, full_name")
      .eq("email_notifications", true)

    if (profilesError) {
      console.error("[v0] Error fetching profiles:", profilesError)
      return NextResponse.json({ error: "Error al obtener perfiles" }, { status: 500 })
    }

    if (!profiles || profiles.length === 0) {
      console.log("[v0] No users with notifications enabled")
      return NextResponse.json({
        success: true,
        message: "No hay usuarios con notificaciones activas",
        count: 0,
      })
    }

    console.log(`[v0] Found ${profiles.length} users with notifications enabled`)

    const today = new Date().toISOString().split("T")[0]
    let sentCount = 0
    const errors: Array<{ email: string; error: string }> = []
    const skipped: string[] = []

    // Send emails to each user
    for (const profile of profiles) {
      if (!profile.email) {
        console.log(`[v0] Skipping user ${profile.id}: no email`)
        skipped.push(`User ${profile.id}: no email`)
        continue
      }

      console.log(`[v0] Processing user ${profile.email}...`)

      // Get today's events for this user
      const { data: events, error: eventsError } = await supabase
        .from("events")
        .select("*, calendars(name)")
        .eq("user_id", profile.id)
        .gte("start_time", `${today}T00:00:00`)
        .lte("start_time", `${today}T23:59:59`)
        .order("start_time", { ascending: true })

      if (eventsError) {
        console.error(`[v0] Error fetching events for user ${profile.id}:`, eventsError)
        errors.push({ email: profile.email, error: "Error al obtener eventos" })
        continue
      }

      console.log(`[v0] Found ${events?.length || 0} events for ${profile.email}`)

      // Send email even if no events (user will see "no events today" message)
      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "Calendario <onboarding@resend.dev>",
            to: [profile.email],
            subject: `📅 Tus eventos para hoy - ${new Date().toLocaleDateString("es-ES", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}`,
            html: generateDailyEventsHTML(events || [], profile.full_name),
          }),
        })

        if (emailResponse.ok) {
          const result = await emailResponse.json()
          sentCount++
          console.log(`[v0] ✅ Email sent successfully to ${profile.email}, ID: ${result.id}`)
        } else {
          const errorData = await emailResponse.json()
          console.error(`[v0] ❌ Failed to send email to ${profile.email}:`, errorData)

          if (errorData.statusCode === 403 && errorData.message?.includes("testing emails")) {
            errors.push({
              email: profile.email,
              error:
                "Resend sandbox: solo puedes enviar a luciano.depalo@fatties.com.ar. Verifica un dominio en resend.com/domains",
            })
          } else {
            errors.push({ email: profile.email, error: errorData.message || "Error desconocido" })
          }
        }
      } catch (emailError) {
        console.error(`[v0] Error sending email to ${profile.email}:`, emailError)
        errors.push({ email: profile.email, error: String(emailError) })
      }
    }

    const summary = {
      success: true,
      message: `Enviados ${sentCount} de ${profiles.length} correos`,
      count: sentCount,
      total: profiles.length,
      errors: errors.length > 0 ? errors : undefined,
      skipped: skipped.length > 0 ? skipped : undefined,
    }

    console.log("[v0] Daily email job completed:", summary)

    return NextResponse.json(summary)
  } catch (error) {
    console.error("[v0] Error in send-daily-events:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
