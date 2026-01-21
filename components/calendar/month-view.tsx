"use client"

import type React from "react"

import type { Event } from "@/lib/types"
import { useState, useEffect, useRef } from "react"
import DayEventsDialog from "./day-events-dialog"
import { createClient } from "@/lib/supabase/client"
import { CheckCircle, XCircle, Trash2, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { activityEvents } from "@/lib/activity-events"

interface MonthViewProps {
  currentDate: Date
  events: Event[]
  onDateSelect: (date: Date) => void
  onEventUpdate?: (event: Event) => void
}

export default function MonthView({ currentDate, events, onDateSelect, onEventUpdate }: MonthViewProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [draggedEvent, setDraggedEvent] = useState<Event | null>(null)
  const [dragOverDay, setDragOverDay] = useState<number | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const actionButtonsRef = useRef<HTMLDivElement>(null)

  const supabase = createClient()

  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedEvent) {
        setSelectedEvent(null)
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (selectedEvent && actionButtonsRef.current && !actionButtonsRef.current.contains(e.target as Node)) {
        setSelectedEvent(null)
      }
    }

    document.addEventListener("keydown", handleEscKey)
    document.addEventListener("mousedown", handleClickOutside)

    return () => {
      document.removeEventListener("keydown", handleEscKey)
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [selectedEvent])

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()

  const isToday = (day: number) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    )
  }

  const getEventsForDay = (day: number) => {
    return events
      .filter((event) => {
        const eventDate = new Date(event.start_time)
        return (
          eventDate.getDate() === day &&
          eventDate.getMonth() === currentDate.getMonth() &&
          eventDate.getFullYear() === currentDate.getFullYear()
        )
      })
      .slice(0, 3)
  }

  const getAllEventsForDay = (day: number) => {
    return events.filter((event) => {
      const eventDate = new Date(event.start_time)
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear()
      )
    })
  }

  const handleDayClick = (day: number) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    const dayEvents = getAllEventsForDay(day)

    if (dayEvents.length > 0) {
      setSelectedDate(clickedDate)
      setDialogOpen(true)
    } else {
      onDateSelect(clickedDate)
    }
  }

  const handleDragStart = (e: React.DragEvent, event: Event) => {
    e.stopPropagation()
    setDraggedEvent(event)
    setSelectedEvent(event)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent, day: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverDay(day)
    e.dataTransfer.dropEffect = "move"
  }

  const handleDragLeave = () => {
    setDragOverDay(null)
  }

  const handleDrop = async (e: React.DragEvent, targetDay: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverDay(null)

    if (!draggedEvent) return

    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), targetDay)
    const oldStartTime = new Date(draggedEvent.start_time)
    const oldEndTime = new Date(draggedEvent.end_time)

    newDate.setHours(oldStartTime.getHours(), oldStartTime.getMinutes(), 0, 0)
    const newEndDate = new Date(newDate)
    newEndDate.setHours(oldEndTime.getHours(), oldEndTime.getMinutes(), 0, 0)

    const updatedEvent = {
      ...draggedEvent,
      start_time: newDate.toISOString(),
      end_time: newEndDate.toISOString(),
    }

    if (onEventUpdate) {
      onEventUpdate(updatedEvent)
    }

    const { error } = await supabase
      .from("events")
      .update({
        start_time: newDate.toISOString(),
        end_time: newEndDate.toISOString(),
      })
      .eq("id", draggedEvent.id)

    if (error) {
      console.error("Error updating event:", error)
      if (onEventUpdate) {
        onEventUpdate(draggedEvent)
      }
    }

    setDraggedEvent(null)
  }

  const handleEventAction = async (action: "completed" | "failed" | "deleted") => {
    if (!selectedEvent) return

    try {
      const startTime = new Date(selectedEvent.start_time)
      const endTime = new Date(selectedEvent.end_time)

      const { error: historyError } = await supabase.from("event_history").insert({
        event_id: selectedEvent.id,
        title: selectedEvent.title,
        description: selectedEvent.description,
        type: selectedEvent.type,
        color: selectedEvent.color,
        start_time: selectedEvent.start_time,
        end_time: selectedEvent.end_time,
        status: action,
        user_id: selectedEvent.user_id,
      })

      if (historyError) throw historyError

      if (action === "deleted") {
        const { error: deleteError } = await supabase.from("events").delete().eq("id", selectedEvent.id)

        if (deleteError) throw deleteError
      } else {
        const { error: updateError } = await supabase
          .from("events")
          .update({ status: action })
          .eq("id", selectedEvent.id)

        if (updateError) throw updateError
      }

      activityEvents.emit()

      setSelectedEvent(null)
      if (onEventUpdate) {
        onEventUpdate({ ...selectedEvent, status: action })
      }
    } catch (error) {
      console.error(`Error marking event as ${action}:`, error)
    }
  }

  const handleEventClick = (e: React.MouseEvent, event: Event) => {
    e.stopPropagation()
    setSelectedEvent(selectedEvent?.id === event.id ? null : event)
  }

  const handleDuplicateEvent = async () => {
    if (!selectedEvent) return

    try {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) {
        console.error("No user found")
        return
      }

      // Create a copy of the event with a new start and end time (same day, same time)
      const newEvent = {
        title: `${selectedEvent.title} (Copia)`,
        description: selectedEvent.description,
        type: selectedEvent.type,
        color: selectedEvent.color,
        start_time: selectedEvent.start_time,
        end_time: selectedEvent.end_time,
        user_id: userData.user.id,
        calendar_id: selectedEvent.calendar_id,
        recurrence_pattern: selectedEvent.recurrence_pattern,
        recurrence_interval: selectedEvent.recurrence_interval,
        recurrence_end_date: selectedEvent.recurrence_end_date,
        recurrence_count: selectedEvent.recurrence_count,
        workdays_only: selectedEvent.workdays_only,
        status: "pending",
      }

      const { error } = await supabase.from("events").insert(newEvent)

      if (error) throw error

      // Emit activity event
      activityEvents.emit()

      setSelectedEvent(null)

      // Refresh the view
      if (onEventUpdate) {
        onEventUpdate(selectedEvent)
      }
    } catch (error) {
      console.error("Error duplicating event:", error)
    }
  }

  return (
    <>
      <div className="flex-1 overflow-auto p-4">
        <div className="grid grid-cols-7 rounded-lg overflow-hidden border border-gray-600/30 dark:border-slate-600/50">
          {["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"].map((day) => (
            <div
              key={day}
              className="bg-gray-200/80 dark:bg-slate-700/80 px-4 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 border-b border-r border-gray-600/30 dark:border-slate-600/50 last:border-r-0"
            >
              {day}
            </div>
          ))}

          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="bg-gray-100/50 dark:bg-slate-800/50 p-2 min-h-[120px] border-b border-r border-gray-600/30 dark:border-slate-600/50 last:border-r-0"
            />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dayEvents = getEventsForDay(day)
            const allDayEvents = getAllEventsForDay(day)
            const isLastRow =
              Math.floor((firstDayOfMonth + day - 1) / 7) === Math.floor((firstDayOfMonth + daysInMonth - 1) / 7)
            const isLastColumn = (firstDayOfMonth + day - 1) % 7 === 6
            const isDragOver = dragOverDay === day

            return (
              <div
                key={day}
                onClick={() => handleDayClick(day)}
                onDragOver={(e) => handleDragOver(e, day)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, day)}
                className={`bg-gray-50/80 dark:bg-slate-800/80 p-2 min-h-[120px] cursor-pointer hover:bg-gray-100/90 dark:hover:bg-slate-700/90 transition-colors ${
                  isToday(day) ? "ring-2 ring-blue-500 ring-inset" : ""
                } ${isDragOver ? "ring-2 ring-green-500 ring-inset bg-green-50/50 dark:bg-green-900/20" : ""} ${!isLastRow ? "border-b" : ""} ${!isLastColumn ? "border-r" : ""} border-gray-600/30 dark:border-slate-600/50`}
              >
                <div className={`text-right mb-2 ${isToday(day) ? "flex justify-end" : ""}`}>
                  <span
                    className={`${
                      isToday(day)
                        ? "flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 text-sm font-bold text-white"
                        : "text-sm font-medium text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {day}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, event)}
                      onClick={(e) => handleEventClick(e, event)}
                      className={`rounded px-2 py-1 text-xs font-medium text-white truncate cursor-move hover:opacity-80 transition-all ${
                        selectedEvent?.id === event.id ? "ring-2 ring-white ring-offset-1" : ""
                      }`}
                      style={{ backgroundColor: event.color }}
                    >
                      {event.title}
                    </div>
                  ))}
                  {allDayEvents.length > 3 && (
                    <div className="text-xs text-gray-600 dark:text-gray-400 px-2">+{allDayEvents.length - 3} más</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {selectedEvent && (
        <div
          ref={actionButtonsRef}
          className="border-t border-gray-600/30 dark:border-slate-600/50 bg-gray-50/80 dark:bg-slate-800/80 p-4"
        >
          <div className="flex items-center justify-center gap-4">
            <Button
              onClick={() => handleEventAction("completed")}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <CheckCircle className="w-5 h-5" />
              Evento Terminado
            </Button>
            <Button
              onClick={() => handleEventAction("failed")}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <XCircle className="w-5 h-5" />
              Evento Fallido
            </Button>
            <Button
              onClick={handleDuplicateEvent}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <Copy className="w-5 h-5" />
              Duplicar Evento
            </Button>
            <Button
              onClick={() => handleEventAction("deleted")}
              variant="secondary"
              className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              <Trash2 className="w-5 h-5" />
              Eliminar Evento
            </Button>
          </div>
          <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-2">
            Evento seleccionado: <span className="font-medium">{selectedEvent.title}</span>
          </p>
        </div>
      )}

      {selectedDate && (
        <DayEventsDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          date={selectedDate}
          events={getAllEventsForDay(selectedDate.getDate())}
        />
      )}
    </>
  )
}
