export function generateTestEmailHTML(eventsCount: number): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Prueba de Notificación</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">🔔 Prueba de Notificación</h1>
              <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 16px;">Sistema de Calendario</p>
            </td>
          </tr>
          
          <!-- Body -->
          <tr>
            <td style="padding: 40px 30px;">
              <div style="background-color: #f0fdf4; border-left: 4px solid #22c55e; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
                <p style="margin: 0; color: #166534; font-size: 16px; font-weight: 600;">✅ ¡Correo de prueba enviado exitosamente!</p>
                <p style="margin: 8px 0 0 0; color: #16a34a; font-size: 14px;">Tu sistema de notificaciones está funcionando correctamente.</p>
              </div>
              
              <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 20px; font-weight: 600;">Información de tu configuración</h2>
              
              <div style="background-color: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">Eventos para hoy:</p>
                <p style="margin: 0; color: #1f2937; font-size: 24px; font-weight: 700;">${eventsCount}</p>
              </div>
              
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; border-radius: 8px; margin-top: 30px;">
                <p style="margin: 0 0 10px 0; color: #92400e; font-size: 14px; font-weight: 600;">⚠️ ¿No encuentras este correo en tu bandeja principal?</p>
                <p style="margin: 0; color: #b45309; font-size: 13px; line-height: 1.6;">
                  Revisa tu carpeta de <strong>Spam o Correo no deseado</strong>. Los correos desde dominios de prueba (onboarding@resend.dev) a veces son marcados como spam. Para evitar esto:
                </p>
                <ul style="margin: 12px 0 0 20px; padding: 0; color: #b45309; font-size: 13px; line-height: 1.8;">
                  <li>Marca este correo como "No es spam"</li>
                  <li>Agrega el remitente a tus contactos</li>
                  <li>O mejor aún: <a href="https://resend.com/domains" style="color: #d97706; text-decoration: underline;">verifica tu dominio en Resend</a></li>
                </ul>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #6b7280; font-size: 13px;">
                Este es un correo automático del Sistema de Calendario
              </p>
              <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 12px;">
                © ${new Date().getFullYear()} - Todos los derechos reservados
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}

export function generateDailyEventsHTML(events: any[], userName?: string): string {
  const greeting = userName ? `Hola ${userName}` : "Hola"
  const today = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  let eventsHTML = ""

  if (events.length === 0) {
    eventsHTML = `
      <div style="background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; border-radius: 8px; text-align: center;">
        <p style="margin: 0; color: #1e40af; font-size: 16px;">📅 No tienes eventos programados para hoy</p>
        <p style="margin: 8px 0 0 0; color: #60a5fa; font-size: 14px;">¡Disfruta tu día libre!</p>
      </div>
    `
  } else {
    eventsHTML = events
      .map((event) => {
        const startTime = new Date(event.start_time).toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        })
        const endTime = new Date(event.end_time).toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        })

        const statusColors: Record<string, { bg: string; border: string; text: string }> = {
          pending: { bg: "#fef3c7", border: "#f59e0b", text: "#92400e" },
          completed: { bg: "#d1fae5", border: "#10b981", text: "#065f46" },
          failed: { bg: "#fee2e2", border: "#ef4444", text: "#991b1b" },
        }

        const colors = statusColors[event.status || "pending"] || statusColors.pending

        return `
          <div style="background-color: #ffffff; border: 2px solid ${colors.border}; border-radius: 8px; padding: 20px; margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
              <h3 style="margin: 0; color: #1f2937; font-size: 18px; font-weight: 600;">${event.title}</h3>
              <span style="background-color: ${colors.bg}; color: ${colors.text}; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; white-space: nowrap; margin-left: 12px;">
                ${event.event_type || "Sin categoría"}
              </span>
            </div>
            <div style="color: #6b7280; font-size: 14px; margin-bottom: 8px;">
              ⏰ ${startTime} - ${endTime}
            </div>
            ${
              event.description
                ? `
              <div style="color: #4b5563; font-size: 14px; line-height: 1.6; margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                ${event.description}
              </div>
            `
                : ""
            }
          </div>
        `
      })
      .join("")
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Eventos del Día</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">📅 Tus Eventos de Hoy</h1>
              <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 16px;">${today}</p>
            </td>
          </tr>
          
          <!-- Greeting -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <p style="margin: 0; color: #1f2937; font-size: 18px; font-weight: 500;">${greeting},</p>
              <p style="margin: 12px 0 0 0; color: #6b7280; font-size: 15px; line-height: 1.6;">
                ${
                  events.length > 0
                    ? `Tienes <strong style="color: #1f2937;">${events.length} evento${events.length > 1 ? "s" : ""}</strong> programado${events.length > 1 ? "s" : ""} para hoy:`
                    : "Aquí está tu resumen diario:"
                }
              </p>
            </td>
          </tr>
          
          <!-- Events List -->
          <tr>
            <td style="padding: 0 30px 40px 30px;">
              ${eventsHTML}
            </td>
          </tr>
          
          <!-- Spam Warning -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 8px;">
                <p style="margin: 0 0 8px 0; color: #92400e; font-size: 13px; font-weight: 600;">💡 Consejo</p>
                <p style="margin: 0; color: #b45309; font-size: 12px; line-height: 1.6;">
                  Si este correo llegó a spam, márcalo como "No es spam" para recibir futuras notificaciones en tu bandeja principal.
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #6b7280; font-size: 13px;">
                Este es un correo automático del Sistema de Calendario
              </p>
              <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 12px;">
                © ${new Date().getFullYear()} - Todos los derechos reservados
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}
