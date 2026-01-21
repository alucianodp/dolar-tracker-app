# Configuración de Notificaciones por Email

Este documento explica cómo configurar las notificaciones por correo electrónico para el calendario.

## Requisitos Previos

1. **Cuenta de Resend**: Crea una cuenta gratuita en [resend.com](https://resend.com)
2. **API Key de Resend**: Genera tu API key desde el dashboard de Resend

## Configuración Paso a Paso

### 1. Variables de Entorno en Vercel

En tu proyecto de Vercel, ve a **Settings → Environment Variables** y agrega:

- **RESEND_API_KEY**: Tu API key de Resend (ej: `re_xxxxxxxxxxxxx`)
- **CRON_SECRET**: Una cadena secreta aleatoria que protejerá tu endpoint (ej: `mi-secreto-super-seguro-123`)

### 2. Configuración del Cron Job

El archivo `vercel.json` ya está configurado para ejecutar el Cron Job automáticamente.

**Configuración actual:**
- **Ruta**: `/api/send-daily-events`
- **Horario**: `0 8 * * *` (8:00 AM UTC todos los días)

**Formatos de horario (Cron Expression):**
- `0 8 * * *` - Todos los días a las 8:00 AM UTC
- `0 9 * * *` - Todos los días a las 9:00 AM UTC
- `0 6 * * 1-5` - Lunes a Viernes a las 6:00 AM UTC
- `0 */6 * * *` - Cada 6 horas

**Nota sobre zonas horarias:**
- Vercel Cron Jobs usan UTC
- Si estás en Argentina (UTC-3), las 8:00 AM UTC = 5:00 AM hora local
- Si quieres correos a las 8:00 AM Argentina, usa `0 11 * * *` (11:00 AM UTC)

### 3. Verificar el Cron Job en Vercel

Después de hacer deploy:

1. Ve a tu proyecto en Vercel
2. Navega a **Settings → Cron Jobs**
3. Deberías ver el Cron Job listado allí
4. Puedes probar manualmente haciendo clic en el botón "Run"

### 4. Verificación del Sistema

**Desde la aplicación:**
1. Haz clic en el ícono de usuario (arriba derecha)
2. Selecciona "Configuración de Notificaciones"
3. Activa "Recibir notificaciones por correo"
4. Ingresa tu email de Gmail
5. Haz clic en "Enviar Correo de Prueba"
6. Verifica que recibas el correo

**Manualmente (para pruebas):**
```bash
curl -X POST https://tu-dominio.vercel.app/api/send-daily-events \
  -H "Authorization: Bearer tu-CRON_SECRET"
```

## Cómo Funciona

1. **Cron Job diario**: Vercel ejecuta `/api/send-daily-events` automáticamente según el horario configurado
2. **Consulta de usuarios**: El endpoint busca todos los usuarios que tienen notificaciones activadas
3. **Eventos del día**: Para cada usuario, busca eventos programados para ese día
4. **Envío de correos**: Si hay eventos, envía un correo con la lista completa
5. **Log de actividad**: Registra el envío en la base de datos

## Configuración de Usuario

Cada usuario puede:
- ✅ Activar/desactivar notificaciones
- ✉️ Configurar su email personal
- ⏰ Elegir la hora preferida para recibir el correo (8 AM, 9 AM, 12 PM)
- 🧪 Enviar un correo de prueba para verificar

## Formato del Correo

El correo incluye:
- Fecha del día
- Lista de todos los eventos programados con:
  - Título y descripción
  - Hora (inicio y fin)
  - Tipo de evento
  - Color distintivo
- Diseño responsive (se ve bien en móvil y desktop)

## Solución de Problemas

**No recibo correos:**
1. Verifica que las variables de entorno estén configuradas
2. Revisa que el email esté correctamente escrito
3. Revisa la carpeta de spam
4. Verifica que tu dominio esté verificado en Resend (para emails de producción)

**Cron Job no se ejecuta:**
1. Verifica que el archivo `vercel.json` esté en la raíz del proyecto
2. Haz un nuevo deploy después de agregar `vercel.json`
3. Verifica en Vercel Settings → Cron Jobs

**Errores en los logs:**
1. Ve a Vercel → Tu Proyecto → Functions
2. Busca `/api/send-daily-events`
3. Revisa los logs de ejecución

## Limitaciones de Resend (Plan Gratuito)

- 100 correos por día
- 3,000 correos por mes
- Algunos ISPs pueden marcar como spam correos de dominios no verificados

Para producción, considera:
- Verificar tu dominio en Resend
- Usar un plan pago si necesitas más volumen
- Configurar SPF, DKIM y DMARC records
```

```tsx file="" isHidden
