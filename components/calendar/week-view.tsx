"use client"

import type React from "react"

import type { Event } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useState, useEffect, useRef } from "react"
import DayEventsDialog from "./day-events-dialog"
import { createClient } from "@/lib/supabase/client"

interface WeekViewProps {
  currentDate: Date
  events: Event[]
  onDateSelect: (date: Date) => void
  onEventUpdate?: (event: Event) => void
}

export default function WeekView({ currentDate, events, onDateSelect, onEventUpdate }: WeekViewProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [draggedEvent, setDraggedEvent] = useState<Event | null>(null)
  const [dragOverCell, setDragOverCell] = useState<{ day: number; hour: number } | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const supabase = createClient()
  const hours = Array.from({ length: 24 }, (_, i) => i)

  useEffect(() => {
    const scrollToBusinessHours = () => {
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
        if (viewport) {
          viewport.scrollTop = 9 * 60
        }
      }
    }

    setTimeout(scrollToBusinessHours, 100)
  }, [currentDate])

  const getWeekDays = () => {
    const days = []
    const startOfWeek = new Date(currentDate)
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay())

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      days.push(day)
    }
    return days
  }

  const weekDays = getWeekDays()

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.start_time)
      return (
        eventDate.getDate() === day.getDate() &&
        eventDate.getMonth() === day.getMonth() &&
        eventDate.getFullYear() === day.getFullYear()
      )
    })
  }

  const getEventPosition = (event: Event) => {
    const startTime = new Date(event.start_time)
    const endTime = new Date(event.end_time)
    const startHour = startTime.getHours() + startTime.getMinutes() / 60
    const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)

    return {
      top: `${startHour * 60}px`,
      height: `${Math.max(duration * 60, 30)}px`,
    }
  }

  const isToday = (day: Date) => {
    const today = new Date()
    return (
      day.getDate() === today.getDate() &&
      day.getMonth() === today.getMonth() &&
      day.getFullYear() === today.getFullYear()
    )
  }

  const handleDayHeaderClick = (day: Date) => {
    const dayEvents = getEventsForDay(day)
    if (dayEvents.length > 0) {
      setSelectedDate(day)
      setDialogOpen(true)
    } else {
      onDateSelect(day)
    }
  }

  const handleDragStart = (e: React.DragEvent, event: Event) => {
    e.stopPropagation()
    setDraggedEvent(event)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent, day: Date, hour: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverCell({ day: day.getDate(), hour })
    e.dataTransfer.dropEffect = "move"
  }

  const handleDragLeave = () => {
    setDragOverCell(null)
  }

  const handleDrop = async (e: React.DragEvent, targetDay: Date, targetHour: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverCell(null)

    if (!draggedEvent) return

    const oldStartTime = new Date(draggedEvent.start_time)
    const oldEndTime = new Date(draggedEvent.end_time)
    const duration = (oldEndTime.getTime() - oldStartTime.getTime()) / (1000 * 60 * 60)

    const newStartTime = new Date(targetDay)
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

  return (
    <>
      <div className="flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="flex">
            <div className="w-16 flex-shrink-0 border-r border-white/20 dark:border-gray-700/50">
              <div className="h-12" />
              {hours.map((hour) => (
                <div key={hour} className="h-[60px] border-b border-white/10 dark:border-gray-700/30 px-2 text-right">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {hour === 0 ? "12 AM" : hour < 12 ? `${hour} AM` : hour === 12 ? "12 PM" : `${hour - 12} PM`}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-1">
              {weekDays.map((day, dayIndex) => (
                <div key={dayIndex} className="flex-1 border-r border-white/20 dark:border-gray-700/50">
                  <div
                    onClick={() => handleDayHeaderClick(day)}
                    className={`h-12 flex flex-col items-center justify-center border-b border-white/20 dark:border-gray-700/50 cursor-pointer hover:bg-gray-100/10 transition-colors ${
                      isToday(day) ? "bg-blue-50 dark:bg-blue-900/20" : ""
                    }`}
                  >
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      {day.toLocaleDateString("es-ES", { weekday: "short" }).toUpperCase()}
                    </span>
                    <span
                      className={`text-lg font-semibold ${
                        isToday(day)
                          ? "flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </div>

                  <div className="relative">
                    {hours.map((hour) => {
                      const isDragOver = dragOverCell?.day === day.getDate() && dragOverCell?.hour === hour
                      return (
                        <div
                          key={hour}
                          className={`h-[60px] border-b border-white/10 dark:border-gray-700/30 cursor-pointer hover:bg-white/20 dark:hover:bg-gray-700/20 transition-colors ${
                            isDragOver ? "bg-green-100/30 dark:bg-green-900/20" : ""
                          }`}
                          onDragOver={(e) => handleDragOver(e, day, hour)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, day, hour)}
                          onClick={() => {
                            const clickedDate = new Date(day)
                            clickedDate.setHours(hour, 0, 0, 0)
                            onDateSelect(clickedDate)
                          }}
                        />
                      )
                    })}

                    {getEventsForDay(day).map((event) => {
                      const position = getEventPosition(event)
                      const isDragging = draggedEvent?.id === event.id
                      return (
                        <div
                          key={event.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, event)}
                          className={`absolute left-1 right-1 overflow-hidden rounded-md px-2 py-1 text-xs font-medium text-white shadow-lg cursor-move hover:opacity-90 transition-opacity ${
                            isDragging ? "opacity-50" : ""
                          }`}
                          style={{
                            top: position.top,
                            height: position.height,
                            backgroundColor: event.color,
                          }}
                        >
                          <div className="truncate font-semibold">{event.title}</div>
                          <div className="truncate opacity-90">
                            {new Date(event.start_time).toLocaleTimeString("es-ES", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      </div>

      {selectedDate && (
        <DayEventsDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          date={selectedDate}
          events={getEventsForDay(selectedDate)}
        />
      )}
    </>
  )
}
