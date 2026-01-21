"use client"

import { useEffect, useState } from "react"
import { X, Check, XCircle, Trash2, Calendar, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface EventHistoryItem {
  id: string
  event_id: string
  title: string
  description: string | null
  type: "task" | "meeting" | "note" | "goal"
  color: string
  status: "completed" | "failed" | "deleted"
  start_time: string
  end_time: string
  created_at: string
  user_id: string
}

interface EventRegistryPanelProps {
  onClose: () => void
}

const statusConfig = {
  completed: {
    label: "Terminado",
    icon: Check,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
  },
  failed: {
    label: "Fallido",
    icon: XCircle,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
  },
  deleted: {
    label: "Eliminado",
    icon: Trash2,
    color: "text-gray-500",
    bgColor: "bg-gray-500/10",
  },
}

const eventTypeColors = {
  task: "bg-pink-500",
  meeting: "bg-red-500",
  note: "bg-blue-500",
  goal: "bg-green-500",
}

export default function EventRegistryPanel({ onClose }: EventRegistryPanelProps) {
  const [history, setHistory] = useState<EventHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "completed" | "failed" | "deleted">("all")

  useEffect(() => {
    fetchHistory()

    const supabase = createClient()
    const channel = supabase
      .channel("event_history_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "event_history" }, () => {
        fetchHistory()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  async function fetchHistory() {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("event_history").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setHistory(data || [])
    } catch (error) {
      console.error("Error fetching event history:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredHistory = filter === "all" ? history : history.filter((item) => item.status === filter)

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Registro de Eventos</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
          className="flex-1"
        >
          Todos
        </Button>
        <Button
          variant={filter === "completed" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("completed")}
          className="flex-1"
        >
          <Check className="h-3 w-3 mr-1" />
          Terminados
        </Button>
        <Button
          variant={filter === "failed" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("failed")}
          className="flex-1"
        >
          <XCircle className="h-3 w-3 mr-1" />
          Fallidos
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="text-center py-8 text-gray-500">Cargando...</div>
        ) : filteredHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No hay eventos en el registro</div>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map((item) => {
              const config = statusConfig[item.status]
              const Icon = config.icon
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-lg border ${config.bgColor} border-gray-200 dark:border-gray-700`}
                >
                  {/* Status Badge */}
                  <div className="flex items-center justify-between mb-2">
                    <div className={`flex items-center gap-1.5 ${config.color} font-medium text-sm`}>
                      <Icon className="h-4 w-4" />
                      {config.label}
                    </div>
                    <div className={`${eventTypeColors[item.type]} h-2 w-2 rounded-full`} />
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{item.title}</h3>

                  {/* Description */}
                  {item.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{item.description}</p>
                  )}

                  {/* Metadata */}
                  <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(item.start_time), "d 'de' MMMM, yyyy", { locale: es })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      {format(new Date(item.start_time), "HH:mm", { locale: es })}
                      {" - "}
                      {format(new Date(item.end_time), "HH:mm", { locale: es })}
                    </div>
                    <div className="text-gray-400 dark:text-gray-500 mt-2">
                      Registrado: {format(new Date(item.created_at), "d/MM/yyyy 'a las' HH:mm", { locale: es })}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
