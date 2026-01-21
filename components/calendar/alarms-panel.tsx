"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { X, Plus, Bell, Trash2, Check } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { activityEvents } from "@/lib/activity-events"

interface Alarm {
  id: string
  title: string
  description: string | null
  alarm_time: string
  is_active: boolean
  created_at: string
}

interface AlarmsPanelProps {
  onClose: () => void
}

export default function AlarmsPanel({ onClose }: AlarmsPanelProps) {
  const [alarms, setAlarms] = useState<Alarm[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [newAlarm, setNewAlarm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
  })
  const supabase = createClient()

  useEffect(() => {
    fetchAlarms()

    // Set up real-time subscription
    const channel = supabase
      .channel("alarms_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "alarms" }, () => {
        fetchAlarms()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchAlarms = async () => {
    const { data, error } = await supabase.from("alarms").select("*").order("alarm_time", { ascending: true })

    if (error) {
      console.error("Error fetching alarms:", error)
      return
    }

    setAlarms(data || [])
  }

  const handleCreateAlarm = async () => {
    if (!newAlarm.title.trim() || !newAlarm.date || !newAlarm.time) return

    const alarmDateTime = `${newAlarm.date}T${newAlarm.time}:00`

    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) return

    const { error } = await supabase.from("alarms").insert({
      title: newAlarm.title,
      description: newAlarm.description || null,
      alarm_time: alarmDateTime,
      user_id: userData.user.id,
      is_active: true,
    })

    if (error) {
      console.error("Error creating alarm:", error)
      return
    }

    setNewAlarm({ title: "", description: "", date: "", time: "" })
    setIsCreating(false)
    fetchAlarms()
    activityEvents.emit()
  }

  const handleToggleAlarm = async (id: string, currentState: boolean) => {
    const { error } = await supabase.from("alarms").update({ is_active: !currentState }).eq("id", id)

    if (error) {
      console.error("Error updating alarm:", error)
    }
  }

  const handleDeleteAlarm = async (id: string) => {
    const { error } = await supabase.from("alarms").delete().eq("id", id)

    if (error) {
      console.error("Error deleting alarm:", error)
    }
  }

  const formatAlarmTime = (alarmTime: string) => {
    const date = new Date(alarmTime)
    return date.toLocaleString("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    })
  }

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white dark:bg-gray-800 shadow-xl border-l border-gray-200 dark:border-gray-700 flex flex-col z-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-blue-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Alarmas</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Create New Alarm */}
        {!isCreating ? (
          <Button onClick={() => setIsCreating(true)} variant="outline" className="w-full mb-4">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Alarma
          </Button>
        ) : (
          <div className="mb-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
            <div className="space-y-3">
              <div>
                <Label htmlFor="alarm-title">Título</Label>
                <Input
                  id="alarm-title"
                  value={newAlarm.title}
                  onChange={(e) => setNewAlarm({ ...newAlarm, title: e.target.value })}
                  placeholder="Título de la alarma"
                />
              </div>
              <div>
                <Label htmlFor="alarm-description">Descripción (opcional)</Label>
                <Textarea
                  id="alarm-description"
                  value={newAlarm.description}
                  onChange={(e) => setNewAlarm({ ...newAlarm, description: e.target.value })}
                  placeholder="Descripción..."
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="alarm-date">Fecha</Label>
                <Input
                  id="alarm-date"
                  type="date"
                  value={newAlarm.date}
                  onChange={(e) => setNewAlarm({ ...newAlarm, date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="alarm-time">Hora</Label>
                <Input
                  id="alarm-time"
                  type="time"
                  value={newAlarm.time}
                  onChange={(e) => setNewAlarm({ ...newAlarm, time: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreateAlarm} size="sm" className="flex-1">
                  Crear
                </Button>
                <Button onClick={() => setIsCreating(false)} variant="outline" size="sm" className="flex-1">
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Alarms List */}
        <div className="space-y-2">
          {alarms.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No hay alarmas creadas</p>
          ) : (
            alarms.map((alarm) => (
              <div
                key={alarm.id}
                className={`p-3 rounded-lg border ${
                  alarm.is_active
                    ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                    : "bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 opacity-60"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">{alarm.title}</h3>
                    {alarm.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{alarm.description}</p>
                    )}
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-2 flex items-center gap-1">
                      <Bell className="h-3 w-3" />
                      {formatAlarmTime(alarm.alarm_time)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggleAlarm(alarm.id, alarm.is_active)}
                      className="h-8 w-8"
                    >
                      <Check className={`h-4 w-4 ${alarm.is_active ? "text-green-600" : "text-gray-400"}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteAlarm(alarm.id)}
                      className="h-8 w-8 text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
