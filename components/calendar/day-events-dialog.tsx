"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, FileText, Target, StickyNote, Users, User } from "lucide-react"
import type { Event } from "@/lib/types"

interface DayEventsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  date: Date
  events: Event[]
}

export default function DayEventsDialog({ open, onOpenChange, date, events }: DayEventsDialogProps) {
  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case "task":
        return <FileText className="h-4 w-4" />
      case "meeting":
        return <Users className="h-4 w-4" />
      case "note":
        return <StickyNote className="h-4 w-4" />
      case "goal":
        return <Target className="h-4 w-4" />
      default:
        return <Calendar className="h-4 w-4" />
    }
  }

  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case "task":
        return "Tarea"
      case "meeting":
        return "Reunión"
      case "note":
        return "Nota"
      case "goal":
        return "Objetivo"
      default:
        return "Evento"
    }
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] dark:bg-slate-800 dark:border-slate-700">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl dark:text-white">
            <Calendar className="h-5 w-5" />
            {formatDate(date)}
          </DialogTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {events.length} {events.length === 1 ? "evento" : "eventos"} este día
          </p>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4">
            {events.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No hay eventos programados para este día
              </div>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-lg border-l-4 bg-white dark:bg-slate-700 p-4 shadow-sm hover:shadow-md transition-shadow"
                  style={{ borderLeftColor: event.color }}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1 dark:text-white">{event.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="flex items-center gap-1"
                          style={{ backgroundColor: `${event.color}20`, color: event.color }}
                        >
                          {getEventTypeIcon(event.type)}
                          {getEventTypeLabel(event.type)}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-3">
                    <Clock className="h-4 w-4" />
                    <span>
                      {formatTime(new Date(event.start_time))} - {formatTime(new Date(event.end_time))}
                    </span>
                  </div>

                  {event.creator_name && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-3">
                      <User className="h-4 w-4" />
                      <span>
                        Creado por: <span className="font-medium">{event.creator_name}</span>
                      </span>
                    </div>
                  )}

                  {event.description && (
                    <div className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-slate-600 rounded p-3">
                      <p className="whitespace-pre-wrap">{event.description}</p>
                    </div>
                  )}

                  {event.type === "goal" && event.goal_progress !== undefined && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-300">Progreso</span>
                        <span className="font-semibold dark:text-white">{event.goal_progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${event.goal_progress}%`,
                            backgroundColor: event.color,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {event.is_sticky && (
                    <div className="mt-3">
                      <Badge variant="outline" className="border-yellow-500 text-yellow-700 dark:text-yellow-400">
                        ⭐ Prioritario
                      </Badge>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
