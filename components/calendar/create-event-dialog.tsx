"use client"

import type React from "react"
import { activityEvents } from "@/lib/activity-events"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import type { EventType } from "@/lib/types"

interface CreateEventDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedDate: Date | null
  onEventCreated?: () => void
}

const EVENT_COLORS = [
  { name: "Azul", value: "#3b82f6" },
  { name: "Verde", value: "#10b981" },
  { name: "Amarillo", value: "#f59e0b" },
  { name: "Rojo", value: "#ef4444" },
  { name: "Rosa", value: "#ec4899" },
  { name: "Morado", value: "#8b5cf6" },
  { name: "Naranja", value: "#f97316" },
  { name: "Cyan", value: "#06b6d4" },
]

export default function CreateEventDialog({
  open,
  onOpenChange,
  selectedDate,
  onEventCreated,
}: CreateEventDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [type, setType] = useState<EventType>("task")
  const [color, setColor] = useState("#3b82f6")
  const [isLoading, setIsLoading] = useState(false)
  const [userFullName, setUserFullName] = useState<string | null>(null)

  const [isRecurring, setIsRecurring] = useState(false)
  const [recurrencePattern, setRecurrencePattern] = useState<"daily" | "custom">("daily")
  const [recurrenceInterval, setRecurrenceInterval] = useState(1)
  const [weekdaysOnly, setWeekdaysOnly] = useState(false)
  const [recurrenceEndType, setRecurrenceEndType] = useState<"date" | "count">("count")
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("")
  const [recurrenceCount, setRecurrenceCount] = useState(10)

  const supabase = createClient()

  useEffect(() => {
    const loadUserProfile = async () => {
      const { data: user } = await supabase.auth.getUser()
      if (!user.user) return

      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.user.id).single()

      if (profile) {
        setUserFullName(profile.full_name)
      }
    }

    loadUserProfile()
  }, [])

  const generateTimeOptions = () => {
    const times: string[] = []
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const time24 = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
        times.push(time24)
      }
    }
    return times
  }

  const formatTimeLabel = (time: string) => {
    const [hour, minute] = time.split(":").map(Number)
    const isPM = hour >= 12
    const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
    return `${hour12}:${minute.toString().padStart(2, "0")}${isPM ? "pm" : "am"}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const { data: user } = await supabase.auth.getUser()
      if (!user.user) throw new Error("No user found")

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.user.id)
        .single()

      if (profileError || !profile) {
        const { error: insertError } = await supabase.from("profiles").insert({
          id: user.user.id,
          full_name: user.user.user_metadata?.full_name || user.user.email?.split("@")[0] || "Usuario",
          email: user.user.email,
        })

        if (insertError) {
          console.error("Error creating profile:", insertError)
          throw new Error("No se pudo crear el perfil de usuario")
        }
      }

      const dateObj = selectedDate || new Date()
      const dateStr = dateObj.toISOString().slice(0, 10)

      const startDateTime = new Date(`${dateStr}T${startTime}`)
      const endDateTime = new Date(`${dateStr}T${endTime}`)

      if (isRecurring) {
        const eventsToCreate = generateRecurringEvents(
          startDateTime,
          endDateTime,
          recurrencePattern === "custom" ? recurrenceInterval : 1,
          weekdaysOnly,
          recurrenceEndType === "date" ? new Date(recurrenceEndDate) : null,
          recurrenceEndType === "count" ? recurrenceCount : null,
        )

        const { data: parentEvent, error: parentError } = await supabase
          .from("events")
          .insert({
            title,
            description: description || null,
            start_time: startDateTime.toISOString(),
            end_time: endDateTime.toISOString(),
            type,
            color,
            user_id: user.user.id,
            is_recurring: true,
            recurrence_pattern: recurrencePattern,
            recurrence_interval: recurrenceInterval,
            recurrence_end_date: recurrenceEndType === "date" ? recurrenceEndDate : null,
            recurrence_count: recurrenceEndType === "count" ? recurrenceCount : null,
            weekdays_only: weekdaysOnly,
          })
          .select()
          .single()

        if (parentError) throw parentError

        const recurringEvents = eventsToCreate.slice(1).map((eventDate) => ({
          title,
          description: description || null,
          start_time: eventDate.start.toISOString(),
          end_time: eventDate.end.toISOString(),
          type,
          color,
          user_id: user.user.id,
          is_recurring: true,
          parent_event_id: parentEvent.id,
          recurrence_pattern: recurrencePattern,
          weekdays_only: weekdaysOnly,
        }))

        if (recurringEvents.length > 0) {
          const { error: recurringError } = await supabase.from("events").insert(recurringEvents)
          if (recurringError) throw recurringError
        }
      } else {
        const { error } = await supabase.from("events").insert({
          title,
          description: description || null,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          type,
          color,
          user_id: user.user.id,
        })

        if (error) throw error
      }

      // Reset form
      setTitle("")
      setDescription("")
      setStartTime("")
      setEndTime("")
      setType("task")
      setColor("#3b82f6")
      setIsRecurring(false)
      setRecurrencePattern("daily")
      setRecurrenceInterval(1)
      setWeekdaysOnly(false)
      setRecurrenceEndType("count")
      setRecurrenceEndDate("")
      setRecurrenceCount(10)

      activityEvents.emit()

      onEventCreated?.()

      onOpenChange(false)
    } catch (error) {
      console.error("Error creating event:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateRecurringEvents = (
    startDate: Date,
    endDate: Date,
    intervalDays: number,
    onlyWeekdays: boolean,
    endByDate: Date | null,
    maxOccurrences: number | null,
  ): Array<{ start: Date; end: Date }> => {
    const events: Array<{ start: Date; end: Date }> = []
    const duration = endDate.getTime() - startDate.getTime()

    const currentStart = new Date(startDate)
    let count = 0
    const maxCount = maxOccurrences || 365 // Safety limit

    while (count < maxCount) {
      if (endByDate && currentStart > endByDate) break

      const isWeekday = currentStart.getDay() >= 1 && currentStart.getDay() <= 5

      if (!onlyWeekdays || isWeekday) {
        const currentEnd = new Date(currentStart.getTime() + duration)
        events.push({ start: new Date(currentStart), end: currentEnd })
        count++
      }

      currentStart.setDate(currentStart.getDate() + intervalDays)
    }

    return events
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      const dateObj = selectedDate ? new Date(selectedDate) : new Date()

      // Round to nearest 15 minutes
      const currentMinutes = dateObj.getMinutes()
      const roundedMinutes = Math.round(currentMinutes / 15) * 15
      dateObj.setMinutes(roundedMinutes)
      dateObj.setSeconds(0)

      const startTimeStr = `${dateObj.getHours().toString().padStart(2, "0")}:${dateObj.getMinutes().toString().padStart(2, "0")}`

      // Add 1 hour for end time
      dateObj.setHours(dateObj.getHours() + 1)
      const endTimeStr = `${dateObj.getHours().toString().padStart(2, "0")}:${dateObj.getMinutes().toString().padStart(2, "0")}`

      setStartTime(startTimeStr)
      setEndTime(endTimeStr)
    }
    onOpenChange(newOpen)
  }

  const timeOptions = generateTimeOptions()

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Evento</DialogTitle>
          <DialogDescription>Agrega una tarea, reunión, nota u objetivo a tu calendario</DialogDescription>
          {userFullName && (
            <p className="text-sm text-muted-foreground mt-1">
              Creado por: <span className="font-medium">{userFullName}</span>
            </p>
          )}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nombre del evento"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tipo</Label>
            <Select value={type} onValueChange={(value) => setType(value as EventType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="task">Tarea</SelectItem>
                <SelectItem value="meeting">Reunión</SelectItem>
                <SelectItem value="note">Nota</SelectItem>
                <SelectItem value="objective">Objetivo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start">Hora de inicio</Label>
              <Select value={startTime} onValueChange={setStartTime} required>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar hora" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {timeOptions.map((time) => (
                    <SelectItem key={time} value={time}>
                      {formatTimeLabel(time)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="end">Hora de fin</Label>
              <Select value={endTime} onValueChange={setEndTime} required>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar hora" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {timeOptions.map((time) => (
                    <SelectItem key={time} value={time}>
                      {formatTimeLabel(time)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    color === c.value ? "ring-2 ring-offset-2 ring-gray-900 dark:ring-gray-100 scale-110" : ""
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles adicionales (opcional)"
              rows={3}
            />
          </div>

          <div className="space-y-3 border-t pt-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="recurring" checked={isRecurring} onCheckedChange={(checked) => setIsRecurring(!!checked)} />
              <Label htmlFor="recurring" className="font-semibold cursor-pointer">
                Evento Recurrente
              </Label>
            </div>

            {isRecurring && (
              <div className="space-y-3 pl-6 border-l-2 border-gray-200 dark:border-gray-700">
                <div className="space-y-2">
                  <Label>Frecuencia</Label>
                  <Select
                    value={recurrencePattern}
                    onValueChange={(v) => setRecurrencePattern(v as "daily" | "custom")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Diariamente</SelectItem>
                      <SelectItem value="custom">Cada X días</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {recurrencePattern === "custom" && (
                  <div className="space-y-2">
                    <Label htmlFor="interval">Repetir cada (días)</Label>
                    <Input
                      id="interval"
                      type="number"
                      min="1"
                      max="365"
                      value={recurrenceInterval}
                      onChange={(e) => setRecurrenceInterval(Number(e.target.value))}
                    />
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="weekdays"
                    checked={weekdaysOnly}
                    onCheckedChange={(checked) => setWeekdaysOnly(!!checked)}
                  />
                  <Label htmlFor="weekdays" className="cursor-pointer text-sm">
                    Solo días laborables (Lunes - Viernes)
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label>Finalizar</Label>
                  <Select value={recurrenceEndType} onValueChange={(v) => setRecurrenceEndType(v as "date" | "count")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="count">Después de X ocurrencias</SelectItem>
                      <SelectItem value="date">En una fecha específica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {recurrenceEndType === "count" && (
                  <div className="space-y-2">
                    <Label htmlFor="count">Número de ocurrencias</Label>
                    <Input
                      id="count"
                      type="number"
                      min="1"
                      max="365"
                      value={recurrenceCount}
                      onChange={(e) => setRecurrenceCount(Number(e.target.value))}
                    />
                  </div>
                )}

                {recurrenceEndType === "date" && (
                  <div className="space-y-2">
                    <Label htmlFor="endDate">Fecha de finalización</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={recurrenceEndDate}
                      onChange={(e) => setRecurrenceEndDate(e.target.value)}
                      min={selectedDate?.toISOString().slice(0, 10) || new Date().toISOString().slice(0, 10)}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creando..." : "Crear Evento"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
