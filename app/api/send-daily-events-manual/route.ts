import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/client"
import { generateDailyEventsHTML } from "@/lib/email-templates"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Manual daily email request received...")

    const supabase = createClient()

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error("[v0] User not authenticated:", userError)
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    console.log("[v0] User authenticated:", user.id)

    // Get user profile with email settings
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      console.error("[v0] Error fetching profile:", profileError)
      return NextResponse.json({ error: "No se pudo obtener el perfil del usuario" }, { status: 500 })
    }

    if (!profile.email) {
      console.error("[v0] User has no email configured")
      return NextResponse.json(
        { error: "No tienes un correo electrónico configurado. Por favor, actualiza tu perfil." },
        { status: 400 },
      )
    }

    console.log(`[v0] Processing daily events for user ${profile.email}...`)

    // Get today's events for this user
    const today = new Date().toISOString().split("T")[0]
    const { data: events, error: eventsError } = await supabase
      .from("events")
      .select("*, calendars(name)")
      .eq("user_id", user.id)
      .gte("start_time", `${today}T00:00:00`)
      .lte("start_time", `${today}T23:59:59`)
      .order("start_time", { ascending: true })

    if (eventsError) {
      console.error(`[v0] Error fetching events:`, eventsError)
      return NextResponse.json({ error: "Error al obtener eventos del día" }, { status: 500 })
    }

    console.log(`[v0] Found ${events?.length || 0} events for today`)

    // Send email with today's events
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
        console.log(`[v0] ✅ Daily events email sent successfully to ${profile.email}, ID: ${result.id}`)

        return NextResponse.json({
          success: true,
          message: "Correo enviado exitosamente",
          emailId: result.id,
          eventsCount: events?.length || 0,
        })
      } else {
        const errorData = await emailResponse.json()
        console.error(`[v0] ❌ Failed to send email:`, errorData)

        if (errorData.statusCode === 403 && errorData.message?.includes("testing emails")) {
          return NextResponse.json(
            {
              error: "Limitación de Resend sandbox",
              details:
                "Sin dominio verificado, solo puedes enviar a: luciano.depalo@fatties.com.ar. Verifica un dominio en resend.com/domains",
            },
            { status: 403 },
          )
        }

        return NextResponse.json(
          {
            error: "Error al enviar el correo",
            details: errorData.message || "Error desconocido",
          },
          { status: 500 },
        )
      }
    } catch (emailError) {
      console.error(`[v0] Error sending email:`, emailError)
      return NextResponse.json({ error: "Error al enviar el correo electrónico" }, { status: 500 })
    }
  } catch (error) {
    console.error("[v0] Error in send-daily-events-manual:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
