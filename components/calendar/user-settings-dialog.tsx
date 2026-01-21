"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { Settings, Mail, Clock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface UserSettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function UserSettingsDialog({ open, onOpenChange }: UserSettingsDialogProps) {
  const [emailNotifications, setEmailNotifications] = useState(false)
  const [notificationTime, setNotificationTime] = useState("08:00")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    if (open) {
      loadSettings()
    }
  }, [open])

  const loadSettings = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data: profile } = await supabase
      .from("profiles")
      .select("email, email_notifications, notification_time")
      .eq("id", user.id)
      .single()

    if (profile) {
      setEmail(profile.email || user.email || "")
      setEmailNotifications(profile.email_notifications || false)
      setNotificationTime(profile.notification_time?.substring(0, 5) || "08:00")
    }
  }

  const handleSave = async () => {
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from("profiles")
      .update({
        email_notifications: emailNotifications,
        notification_time: `${notificationTime}:00`,
        email: email,
      })
      .eq("id", user.id)

    if (error) {
      toast({
        title: "Error",
        description: "No se pudieron guardar las configuraciones",
        variant: "destructive",
      })
    } else {
      toast({
        title: "Configuración guardada",
        description: "Tus preferencias han sido actualizadas",
      })
      onOpenChange(false)
    }
    setLoading(false)
  }

  const handleTestEmail = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/test-email", {
        method: "POST",
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "✅ Correo de prueba enviado",
          description: (
            <div className="space-y-2">
              <p>
                Revisa tu bandeja de entrada y <strong>carpeta de spam</strong>.
              </p>
              <p className="text-xs">
                Los correos desde dominios de prueba suelen ir a spam. Márcalo como "No es spam" para futuros correos.
              </p>
            </div>
          ),
          duration: 8000,
        })
      } else {
        toast({
          title: "⚠️ Limitación de Resend",
          description: result.details
            ? "Sin dominio verificado, solo puedes recibir correos en: luciano.depalo@fatties.com.ar"
            : result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo enviar el correo de prueba",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleSendDailyEvents = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/send-daily-events-manual", {
        method: "POST",
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "✅ Correo diario enviado",
          description: (
            <div className="space-y-2">
              <p>Se envió un correo con {result.eventsCount || 0} evento(s) de hoy.</p>
              <p className="text-xs">
                Revisa tu bandeja de entrada y <strong>carpeta de spam</strong>.
              </p>
            </div>
          ),
          duration: 8000,
        })
      } else {
        toast({
          title: "Error al enviar correo",
          description: result.error || "No se pudo enviar el correo diario",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo enviar el correo diario",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuración de Notificaciones
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Correo Electrónico
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu-email@ejemplo.com"
            />
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/20 p-3 text-xs text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
              <p className="font-semibold mb-1">⚠️ Modo de Prueba de Resend</p>
              <p className="mb-2">
                Sin dominio verificado, solo puedes recibir correos en:{" "}
                <span className="font-mono font-bold">luciano.depalo@fatties.com.ar</span>
              </p>
              <p className="text-[11px] leading-relaxed">
                Para enviar a cualquier email:{" "}
                <a
                  href="https://resend.com/domains"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-amber-700 dark:hover:text-amber-300"
                >
                  Verifica un dominio en Resend
                </a>{" "}
                y cambia el <span className="font-mono">from</span> a usar ese dominio.
              </p>
            </div>
          </div>

          {/* Email Notifications Toggle */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="email-notifications" className="text-base font-medium">
                Notificaciones por Email
              </Label>
              <p className="text-sm text-muted-foreground">Recibe un correo diario con tus eventos</p>
            </div>
            <Switch id="email-notifications" checked={emailNotifications} onCheckedChange={setEmailNotifications} />
          </div>

          {/* Notification Time */}
          {emailNotifications && (
            <div className="space-y-2">
              <Label htmlFor="notification-time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Hora de Notificación
              </Label>
              <Input
                id="notification-time"
                type="time"
                value={notificationTime}
                onChange={(e) => setNotificationTime(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Recibirás un correo cada día a las {notificationTime} con los eventos del día
              </p>
            </div>
          )}

          {/* Test Email Button */}
          {emailNotifications && (
            <div className="flex gap-2">
              <Button onClick={handleTestEmail} variant="outline" className="flex-1 bg-transparent" disabled={loading}>
                <Mail className="mr-2 h-4 w-4" />
                {loading ? "Enviando..." : "Correo de Prueba"}
              </Button>
              <Button
                onClick={handleSendDailyEvents}
                variant="outline"
                className="flex-1 bg-blue-500/10 border-blue-500/50 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400"
                disabled={loading}
              >
                <Clock className="mr-2 h-4 w-4" />
                {loading ? "Enviando..." : "Eventos de Hoy"}
              </Button>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button onClick={() => onOpenChange(false)} variant="outline" className="flex-1">
            Cancelar
          </Button>
          <Button onClick={handleSave} className="flex-1" disabled={loading}>
            Guardar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
