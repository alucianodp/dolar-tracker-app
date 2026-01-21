# Guía de Configuración de Resend para Envío de Emails

## Problema Actual

Resend en **modo sandbox** (sin dominio verificado) solo permite enviar correos a la dirección de email del propietario de la cuenta de Resend: `luciano.depalo@fatties.com.ar`

Si intentas enviar emails a otras direcciones, recibirás este error:
```
"You can only send testing emails to your own email address (luciano.depalo@fatties.com.ar). 
To send emails to other recipients, please verify a domain at resend.com/domains"
```

## Solución: Verificar un Dominio

Para enviar emails a **cualquier dirección**, debes verificar un dominio en Resend.

### Paso 1: Agregar Dominio en Resend

1. Ve a [resend.com/domains](https://resend.com/domains)
2. Haz clic en **"Add Domain"**
3. Ingresa tu dominio (ej: `fatties.com.ar`) o un subdominio (ej: `mail.fatties.com.ar`)
4. Haz clic en **"Add Domain"**

### Paso 2: Configurar Registros DNS

Resend te mostrará 3 registros DNS que debes agregar en tu proveedor de dominio:

#### **Registro SPF (TXT)**
- **Host/Name**: `@` o tu dominio
- **Type**: `TXT`
- **Value**: `v=spf1 include:_spf.resend.com ~all`
- **TTL**: 3600 (o automático)

#### **Registro DKIM (TXT)**
- **Host/Name**: `resend._domainkey` (o el que te indique Resend)
- **Type**: `TXT`
- **Value**: El valor largo que Resend te proporciona
- **TTL**: 3600 (o automático)

#### **Registro DMARC (TXT)** (Opcional pero recomendado)
- **Host/Name**: `_dmarc`
- **Type**: `TXT`
- **Value**: `v=DMARC1; p=none; rua=mailto:dmarc@tudominio.com`
- **TTL**: 3600 (o automático)

### Paso 3: Verificar Registros DNS

1. Espera 5-15 minutos para que los DNS se propaguen (puede tomar hasta 24 horas)
2. En Resend, haz clic en **"Verify DNS Records"** o **"Check DNS"**
3. Si los registros están correctos, verás ✅ junto a cada uno
4. El estado del dominio cambiará a **"Verified"**

### Paso 4: Actualizar el Código

Una vez verificado el dominio, actualiza el `from` en los archivos de API:

**Antes:**
```typescript
from: "Calendario <onboarding@resend.dev>",
```

**Después:**
```typescript
from: "Calendario <notificaciones@tudominio.com>",
// O usa un subdominio verificado:
from: "Calendario <noreply@mail.tudominio.com>",
```

Archivos a actualizar:
- `app/api/test-email/route.ts`
- `app/api/send-daily-events/route.ts`

### Paso 5: Probar

1. Ve a la configuración de notificaciones en el calendario
2. Ingresa **cualquier email** (ya no tiene que ser luciano.depalo@fatties.com.ar)
3. Haz clic en **"Enviar Correo de Prueba"**
4. Revisa la bandeja de entrada (y spam) del email destino

---

## Alternativa: Usar Solo el Email Verificado

Si no puedes verificar un dominio ahora, puedes:

1. **Usar solo `luciano.depalo@fatties.com.ar`** para pruebas
2. Todos los usuarios que quieran recibir notificaciones deben usar ese email temporalmente
3. Una vez verificado el dominio, podrán usar sus propios emails

---

## Proveedores DNS Comunes

### GoDaddy
1. Panel de Control → Dominios → DNS
2. Agregar registros TXT según los valores de Resend

### Cloudflare
1. Dashboard → Dominio → DNS
2. Add Record → Type: TXT
3. Pegar los valores de Resend

### Namecheap
1. Domain List → Manage → Advanced DNS
2. Add New Record → TXT Record
3. Ingresar valores de Resend

---

## Verificación y Debugging

### Verificar registros DNS manualmente:

```bash
# SPF
dig TXT tudominio.com

# DKIM
dig TXT resend._domainkey.tudominio.com

# DMARC
dig TXT _dmarc.tudominio.com
```

### Herramientas online:
- [MXToolbox](https://mxtoolbox.com/SuperTool.aspx)
- [DNS Checker](https://dnschecker.org/)

---

## Preguntas Frecuentes

**¿Cuánto tarda la verificación?**
- Usualmente 5-15 minutos, máximo 24 horas

**¿Puedo usar un subdominio?**
- Sí, es recomendado usar `mail.tudominio.com` o `email.tudominio.com`

**¿Necesito un dominio pagado?**
- Sí, necesitas un dominio propio (no puedes usar @gmail.com, @hotmail.com, etc.)

**¿Cuántos emails puedo enviar?**
- Plan gratuito de Resend: 100 emails/día, 3,000/mes

---

## Soporte

Si tienes problemas:
- Documentación oficial: [resend.com/docs](https://resend.com/docs)
- Soporte de Resend: support@resend.com
