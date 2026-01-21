"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Bell, Trash2 } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

type Alert = {
  id: string
  type: string
  threshold: number
  condition: "above" | "below"
}

export function AlertsSection() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [selectedType, setSelectedType] = useState<string>("blue")
  const [threshold, setThreshold] = useState<string>("")
  const [condition, setCondition] = useState<"above" | "below">("above")
  const { toast } = useToast()

  const handleAddAlert = () => {
    if (!threshold) {
      toast({
        title: "Error",
        description: "Por favor ingresa un valor de umbral",
        variant: "destructive",
      })
      return
    }

    const newAlert: Alert = {
      id: Date.now().toString(),
      type: selectedType,
      threshold: Number.parseFloat(threshold),
      condition,
    }

    setAlerts([...alerts, newAlert])
    setThreshold("")

    toast({
      title: "Alerta creada",
      description: `Te notificaremos cuando el dólar ${selectedType.toUpperCase()} esté ${
        condition === "above" ? "por encima de" : "por debajo de"
      } $${threshold}`,
    })
  }

  const handleDeleteAlert = (id: string) => {
    setAlerts(alerts.filter((alert) => alert.id !== id))
    toast({
      title: "Alerta eliminada",
      description: "La alerta ha sido eliminada correctamente",
    })
  }

  return (
    <Card className="bg-background/40 backdrop-blur-xl border-border/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          <CardTitle>Alertas de Precio</CardTitle>
        </div>
        <p className="text-sm text-muted-foreground">
          Recibe notificaciones cuando el dólar alcance tu precio objetivo
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="alert-type">Tipo de Dólar</Label>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger id="alert-type" className="border-primary/20 focus:ring-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blue">Blue</SelectItem>
                <SelectItem value="oficial">Oficial</SelectItem>
                <SelectItem value="ccl">CCL</SelectItem>
                <SelectItem value="mep">MEP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="condition">Condición</Label>
            <Select value={condition} onValueChange={(value) => setCondition(value as "above" | "below")}>
              <SelectTrigger id="condition" className="border-primary/20 focus:ring-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="above">Por encima de</SelectItem>
                <SelectItem value="below">Por debajo de</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="threshold">Precio Umbral</Label>
            <Input
              id="threshold"
              type="number"
              placeholder="1500.00"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="font-mono border-primary/20 focus-visible:ring-primary"
            />
          </div>

          <div className="flex items-end">
            <Button onClick={handleAddAlert} className="w-full bg-primary hover:bg-accent transition-all duration-300">
              Crear Alerta
            </Button>
          </div>
        </div>

        {alerts.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Alertas Activas</h4>
            <div className="space-y-2">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between rounded-lg border border-primary/20 p-3 bg-background/30 hover:bg-primary/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Bell className="h-4 w-4 text-accent" />
                    <div>
                      <p className="text-sm font-medium">
                        Dólar {alert.type.toUpperCase()} {alert.condition === "above" ? ">" : "<"}{" "}
                        <span className="text-emerald-500 dark:text-emerald-400">${alert.threshold.toFixed(2)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Notificación cuando esté {alert.condition === "above" ? "por encima" : "por debajo"} del umbral
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteAlert(alert.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {alerts.length === 0 && (
          <div className="rounded-lg border border-dashed border-primary/30 p-8 text-center">
            <Bell className="mx-auto h-8 w-8 text-muted-foreground opacity-50" />
            <p className="mt-2 text-sm text-muted-foreground">No tienes alertas configuradas</p>
            <p className="text-xs text-muted-foreground">
              Crea una alerta para recibir notificaciones de cambios de precio
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
