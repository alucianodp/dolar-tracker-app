"use client"

import { useState, useEffect } from "react"
import { X, Calendar, Clock, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client" // Fixed import to use createClient instead of createBrowserClient
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface KanbanBoardPanelProps {
  onClose: () => void
}

interface Event {
  id: string
  title: string
  event_type: string
  date: string
  start_time: string | null
  end_time: string | null
  color: string
  status?: string
  profiles?: {
    full_name: string | null
  }
}

export default function KanbanBoardPanel({ onClose }: KanbanBoardPanelProps) {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient() // Updated to use createClient()

  useEffect(() => {
    loadEvents()

    // Real-time subscription
    const channel = supabase
      .channel("kanban-events")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "events",
        },
        () => {
          loadEvents()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  async function loadEvents() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data, error } = await supabase
        .from("events")
        .select(
          `
          id,
          title,
          event_type,
          date,
          start_time,
          end_time,
          color,
          status,
          profiles:user_id (
            full_name
          )
        `,
        )
        .eq("user_id", user.id)
        .order("date", { ascending: true })
        .order("start_time", { ascending: true })

      if (error) throw error

      setEvents(data || [])
    } catch (error) {
      console.error("Error loading events:", error)
    } finally {
      setLoading(false)
    }
  }

  // Categorize events into columns
  const today = format(new Date(), "yyyy-MM-dd")

  const todoEvents = events.filter((e) => !e.status && e.date > today)

  const inProgressEvents = events.filter((e) => !e.status && e.date === today)

  const completedEvents = events.filter((e) => e.status === "completed")

  const failedEvents = events.filter((e) => e.status === "failed")

  const columns = [
    {
      title: "Por Hacer",
      events: todoEvents,
      color: "bg-blue-500",
      bgColor: "bg-blue-500/10 dark:bg-blue-500/20",
      borderColor: "border-blue-500/30",
    },
    {
      title: "En Progreso",
      events: inProgressEvents,
      color: "bg-amber-500",
      bgColor: "bg-amber-500/10 dark:bg-amber-500/20",
      borderColor: "border-amber-500/30",
    },
    {
      title: "Completados",
      events: completedEvents,
      color: "bg-green-500",
      bgColor: "bg-green-500/10 dark:bg-green-500/20",
      borderColor: "border-green-500/30",
    },
    {
      title: "Fallidos",
      events: failedEvents,
      color: "bg-red-500",
      bgColor: "bg-red-500/10 dark:bg-red-500/20",
      borderColor: "border-red-500/30",
    },
  ]

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-7xl h-[90vh] bg-white dark:bg-gray-800 rounded-lg shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 p-4">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Tablero Kanban</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Kanban Board */}
        <div className="flex-1 overflow-hidden p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500 dark:text-gray-400">Cargando eventos...</div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 h-full">
              {columns.map((column) => (
                <div key={column.title} className="flex flex-col gap-3">
                  {/* Column Header */}
                  <div className={`${column.bgColor} ${column.borderColor} border-2 rounded-lg p-3`}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{column.title}</h3>
                      <span className={`${column.color} text-white text-xs font-bold px-2 py-1 rounded-full`}>
                        {column.events.length}
                      </span>
                    </div>
                  </div>

                  {/* Column Content */}
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {column.events.length === 0 ? (
                      <div className="text-center text-gray-400 dark:text-gray-500 text-sm mt-4">No hay eventos</div>
                    ) : (
                      column.events.map((event) => (
                        <Card
                          key={event.id}
                          className="p-3 border-l-4 hover:shadow-md transition-shadow cursor-pointer dark:bg-gray-700/50"
                          style={{ borderLeftColor: event.color }}
                        >
                          <h4 className="font-medium text-sm text-gray-900 dark:text-white mb-2 line-clamp-2">
                            {event.title}
                          </h4>

                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                              <Calendar className="h-3 w-3" />
                              <span>{format(new Date(event.date), "d 'de' MMM", { locale: es })}</span>
                            </div>

                            {event.start_time && (
                              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                <Clock className="h-3 w-3" />
                                <span>
                                  {event.start_time.slice(0, 5)}
                                  {event.end_time && ` - ${event.end_time.slice(0, 5)}`}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                              <User className="h-3 w-3" />
                              <span>{event.profiles?.full_name || "Sin asignar"}</span>
                            </div>
                          </div>

                          <div className="mt-2">
                            <span
                              className="inline-block text-xs px-2 py-1 rounded-full"
                              style={{ backgroundColor: event.color, color: "white" }}
                            >
                              {event.event_type}
                            </span>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
