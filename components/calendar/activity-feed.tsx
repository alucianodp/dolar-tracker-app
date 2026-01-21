"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Calendar, StickyNote, Target, Bell, CheckCircle, XCircle, Trash2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { activityEvents } from "@/lib/activity-events"

interface Activity {
  id: string
  type: "event" | "sticky_note" | "objective" | "alarm" | "event_completed" | "event_failed" | "event_deleted"
  title: string
  timestamp: string
  color?: string
}

export default function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()

    const unsubscribeInstant = activityEvents.subscribe(() => {
      console.log("[v0] Activity event received, refreshing feed")
      fetchActivities()
    })

    // Set up real-time subscriptions for all activity sources
    const supabase = createClient()

    const eventsSubscription = supabase
      .channel("events_changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "events" }, () => {
        fetchActivities()
      })
      .subscribe()

    const stickiesSubscription = supabase
      .channel("stickies_changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "sticky_notes" }, () => {
        fetchActivities()
      })
      .subscribe()

    const objectivesSubscription = supabase
      .channel("objectives_changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "objectives" }, () => {
        fetchActivities()
      })
      .subscribe()

    const alarmsSubscription = supabase
      .channel("alarms_changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "alarms" }, () => {
        fetchActivities()
      })
      .subscribe()

    const historySubscription = supabase
      .channel("history_changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "event_history" }, () => {
        fetchActivities()
      })
      .subscribe()

    return () => {
      unsubscribeInstant()
      eventsSubscription.unsubscribe()
      stickiesSubscription.unsubscribe()
      objectivesSubscription.unsubscribe()
      alarmsSubscription.unsubscribe()
      historySubscription.unsubscribe()
    }
  }, [])

  async function fetchActivities() {
    try {
      const supabase = createClient()

      // Fetch recent events
      const { data: events } = await supabase
        .from("events")
        .select("id, title, created_at, color")
        .order("created_at", { ascending: false })
        .limit(5)

      // Fetch recent sticky notes
      const { data: stickies } = await supabase
        .from("sticky_notes")
        .select("id, title, created_at, color")
        .order("created_at", { ascending: false })
        .limit(5)

      // Fetch recent objectives
      const { data: objectives } = await supabase
        .from("objectives")
        .select("id, title, created_at")
        .order("created_at", { ascending: false })
        .limit(5)

      // Fetch recent alarms
      const { data: alarms } = await supabase
        .from("alarms")
        .select("id, title, created_at")
        .order("created_at", { ascending: false })
        .limit(5)

      // Fetch recent event history
      const { data: history } = await supabase
        .from("event_history")
        .select("id, title, status, created_at")
        .order("created_at", { ascending: false })
        .limit(5)

      // Combine all activities
      const allActivities: Activity[] = []

      if (events) {
        allActivities.push(
          ...events.map((e) => ({
            id: e.id,
            type: "event" as const,
            title: e.title,
            timestamp: e.created_at,
            color: e.color,
          })),
        )
      }

      if (stickies) {
        allActivities.push(
          ...stickies.map((s) => ({
            id: s.id,
            type: "sticky_note" as const,
            title: s.title,
            timestamp: s.created_at,
            color: s.color,
          })),
        )
      }

      if (objectives) {
        allActivities.push(
          ...objectives.map((o) => ({
            id: o.id,
            type: "objective" as const,
            title: o.title,
            timestamp: o.created_at,
          })),
        )
      }

      if (alarms) {
        allActivities.push(
          ...alarms.map((a) => ({
            id: a.id,
            type: "alarm" as const,
            title: a.title,
            timestamp: a.created_at,
          })),
        )
      }

      if (history) {
        allActivities.push(
          ...history.map((h) => ({
            id: h.id,
            type:
              h.status === "completed"
                ? ("event_completed" as const)
                : h.status === "failed"
                  ? ("event_failed" as const)
                  : ("event_deleted" as const),
            title: h.title,
            timestamp: h.created_at,
          })),
        )
      }

      // Sort by timestamp and get the 10 most recent
      allActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      setActivities(allActivities.slice(0, 10))
      setLoading(false)
    } catch (error) {
      console.error("Error fetching activities:", error)
      setLoading(false)
    }
  }

  const getActivityIcon = (type: Activity["type"]) => {
    switch (type) {
      case "event":
        return <Calendar className="h-4 w-4" />
      case "sticky_note":
        return <StickyNote className="h-4 w-4" />
      case "objective":
        return <Target className="h-4 w-4" />
      case "alarm":
        return <Bell className="h-4 w-4" />
      case "event_completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "event_failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "event_deleted":
        return <Trash2 className="h-4 w-4 text-gray-500" />
    }
  }

  const getActivityLabel = (type: Activity["type"]) => {
    switch (type) {
      case "event":
        return "Evento creado"
      case "sticky_note":
        return "Nota creada"
      case "objective":
        return "Objetivo creado"
      case "alarm":
        return "Alarma creada"
      case "event_completed":
        return "Evento completado"
      case "event_failed":
        return "Evento fallido"
      case "event_deleted":
        return "Evento eliminado"
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Actividad Reciente</h3>
        <div className="text-xs text-gray-500 dark:text-gray-400">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Actividad Reciente</h3>
      <div className="flex flex-col gap-1.5 max-h-80 overflow-y-auto">
        {activities.length === 0 ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">No hay actividad reciente</p>
        ) : (
          activities.map((activity) => (
            <div
              key={`${activity.type}-${activity.id}`}
              className="flex items-start gap-2 p-2 rounded-lg bg-white/50 dark:bg-gray-800/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-colors border border-gray-200/50 dark:border-gray-700/50"
            >
              <div
                className="mt-0.5 flex-shrink-0 p-1.5 rounded-md"
                style={{ backgroundColor: activity.color ? `${activity.color}20` : undefined }}
              >
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">{activity.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{getActivityLabel(activity.type)}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {formatDistanceToNow(new Date(activity.timestamp), {
                    addSuffix: true,
                    locale: es,
                  })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
