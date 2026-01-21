"use client"

import type React from "react"

import type { Event } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useState, useEffect, useRef } from "react"
import DayEventsDialog from "./day-events-dialog"
import { Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

interface DayViewProps {
  currentDate: Date
  events: Event[]
  onDateSelect: (date: Date) => void
  onEventUpdate?: (event: Event) => void
}

export default function DayView({ currentDate, events, onDateSelect, onEventUpdate }: DayViewProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [draggedEvent, setDraggedEvent] = useState<Event | null>(null)
  const [dragOverHour, setDragOverHour] = useState<number | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const supabase = createClient()
  const hours = Array.from({ length: 24 }, (_, i) => i)

  useEffect(() => {
    const scrollToBusinessHours = () => {
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
        if (viewport) {
          viewport.scrollTop = 9 * 80
        }
      }
    }

    setTimeout(scrollToBusinessHours, 100)
  }, [currentDate])

  const getEventsForDay = () => {
    return events.filter((event) => {
      const eventDate = new Date(event.start_time)
      return (
        eventDate.getDate() === currentDate.getDate() &&
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear()
      )
    })
  }

  const getEventPosition = (event: Event) => {
    const startTime = new Date(event.start_time)
    const endTime = new Date(event.end_time)
    const startHour = startTime.getHours() + startTime.getMinutes() / 60
    const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)

    return {
      top: `${startHour * 80}px`,
      height: `${Math.max(duration * 80, 40)}px`,
    }
  }

  const handleDragStart = (e: React.DragEvent, event: Event) => {
    e.stopPropagation()
    setDraggedEvent(event)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent, hour: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverHour(hour)
    e.dataTransfer.dropEffect = "move"
  }

  const handleDragLeave = () => {
    setDragOverHour(null)
  }

  const handleDrop = async (e: React.DragEvent, targetHour: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverHour(null)

    if (!draggedEvent) return

    const oldStartTime = new Date(draggedEvent.start_time)
    const oldEndTime = new Date(draggedEvent.end_time)
    const duration = (oldEndTime.getTime() - oldStartTime.getTime()) / (1000 * 60 * 60)

    const newStartTime = new Date(currentDate)
    newStartTime.setHours(targetHour, 0, 0, 0)

    const newEndTime = new Date(newStartTime)
    newEndTime.setHours(newStartTime.getHours() + duration)

    const updatedEvent = {
      ...draggedEvent,
      start_time: newStartTime.toISOString(),
      end_time: newEndTime.toISOString(),
    }

    if (onEventUpdate) {
      onEventUpdate(updatedEvent)
    }

    const { error } = await supabase
      .from("events")
      .update({
        start_time: newStartTime.toISOString(),
        end_time: newEndTime.toISOString(),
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

  const dayEvents = getEventsForDay()

  return (
    <>
      <div className="flex-1 overflow-hidden">
        {dayEvents.length > 0 && (
          <div className="px-4 py-2 border-b border-white/20 dark:border-gray-700/50">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDialogOpen(true)}
              className="dark:bg-slate-700 dark:text-white dark:border-slate-600"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Ver todos los eventos ({dayEvents.length})
            </Button>
          </div>
        )}

        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="flex">
            {/* Time column */}
            <div className="w-20 flex-shrink-0 border-r border-white/20">
              {hours.map((hour) => (
                <div key={hour} className="h-[80px] border-b border-white/10 px-2 text-right">
                  <span className="text-sm font-medium text-gray-500">
                    {hour === 0 ? "12 AM" : hour < 12 ? `${hour} AM` : hour === 12 ? "12 PM" : `${hour - 12} PM`}
                  </span>
                </div>
              ))}
            </div>

            {/* Day column */}
            <div className="flex-1">
              <div className="relative">
                {hours.map((hour) => {
                  const isDragOver = dragOverHour === hour
                  return (
                    <div
                      key={hour}
                      className={`h-[80px] border-b border-white/10 cursor-pointer hover:bg-white/20 transition-colors ${
                        isDragOver ? "bg-green-100/30 dark:bg-green-900/20" : ""
                      }`}
                      onDragOver={(e) => handleDragOver(e, hour)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, hour)}
                      onClick={() => {
                        const clickedDate = new Date(currentDate)
                        clickedDate.setHours(hour, 0, 0, 0)
                        onDateSelect(clickedDate)
                      }}
                    />
                  )
                })}

                {/* Events */}
                {dayEvents.map((event) => {
                  const position = getEventPosition(event)
                  const isDragging = draggedEvent?.id === event.id
                  return (
                    <div
                      key={event.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, event)}
                      className={`absolute left-4 right-4 overflow-hidden rounded-lg px-4 py-3 text-sm font-medium text-white shadow-xl cursor-move hover:opacity-90 transition-opacity ${
                        isDragging ? "opacity-50" : ""
                      }`}
                      style={{
                        top: position.top,
                        height: position.height,
                        backgroundColor: event.color,
                      }}
                    >
                      <div className="font-bold text-base mb-1">{event.title}</div>
                      <div className="opacity-90">
                        {new Date(event.start_time).toLocaleTimeString("es-ES", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {" - "}
                        {new Date(event.end_time).toLocaleTimeString("es-ES", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      {event.description && <div className="mt-2 text-xs opacity-80">{event.description}</div>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      <DayEventsDialog open={dialogOpen} onOpenChange={setDialogOpen} date={currentDate} events={dayEvents} />
    </>
  )
}
