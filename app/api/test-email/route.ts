import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateTestEmailHTML } from "@/lib/email-templates"

export async function POST() {
  try {
    const supabase = await createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    // Get user profile with email
    const { data: profile } = await supabase.from("profiles").select("email, full_name").eq("id", user.id).single()

    const emailToUse = profile?.email || user.email

    if (!emailToUse) {
      return NextResponse.json(
        {
          error: "No se encontró un correo electrónico. Por favor, ingresa tu email en la configuración.",
        },
        { status: 400 },
      )
    }

    console.log("[v0] Sending test email to:", emailToUse)

    // Get today's events count
    const today = new Date().toISOString().split("T")[0]
    const { data: events } = await supabase
      .from("events")
      .select("id")
      .eq("user_id", user.id)
      .gte("start_time", `${today}T00:00:00`)
      .lte("start_time", `${today}T23:59:59`)

    // Send test email using Resend
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Calendario <onboarding@resend.dev>",
        to: [emailToUse],
        subject: "🔔 Prueba de Notificación - Calendario",
        html: generateTestEmailHTML(events?.length || 0),
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("[v0] Resend API error:", errorData)

      return NextResponse.json(
        {
          error: "Error al enviar el correo",
          details: errorData.message || "Error desconocido",
          isResendSandbox: errorData.statusCode === 403,
        },
        { status: response.status },
      )
    }

    const result = await response.json()
    console.log("[v0] Test email sent successfully:", result)

    return NextResponse.json({
      success: true,
      message: `Correo de prueba enviado a ${emailToUse}`,
      emailId: result.id,
    })
  } catch (error) {
    console.error("[v0] Error sending test email:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
