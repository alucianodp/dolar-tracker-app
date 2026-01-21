"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Event } from "@/lib/types"
import WeekView from "./week-view"
import MonthView from "./month-view"
import DayView from "./day-view"

interface CalendarGridProps {
  currentDate: Date
  view: "day" | "week" | "month"
  onDateSelect: (date: Date) => void
  refreshTrigger?: number
}

export default function CalendarGrid({ currentDate, view, onDateSelect, refreshTrigger }: CalendarGridProps) {
  const [events, setEvents] = useState<Event[]>([])
  const supabase = createClient()

  useEffect(() => {
    loadEvents()

    // Subscribe to real-time changes
    const channel = supabase
      .channel("events_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => {
        loadEvents()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentDate, view, refreshTrigger])

  const loadEvents = async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) return

    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        profiles!events_user_id_fkey(full_name)
      `)
      .eq("user_id", user.user.id)
      .order("start_time", { ascending: true })

    if (!error && data) {
      const eventsWithCreator = data.map((event: any) => ({
        ...event,
        creator_name: event.profiles?.full_name || null,
        profiles: undefined, // Remove nested profiles object
      }))
      setEvents(eventsWithCreator)
    }
  }

  const handleEventUpdate = (updatedEvent: Event) => {
    setEvents((prevEvents) => prevEvents.map((event) => (event.id === updatedEvent.id ? updatedEvent : event)))
  }

  if (view === "week") {
    return (
      <WeekView
        currentDate={currentDate}
        events={events}
        onDateSelect={onDateSelect}
        onEventUpdate={handleEventUpdate}
      />
    )
  } else if (view === "month") {
    return (
      <MonthView
        currentDate={currentDate}
        events={events}
        onDateSelect={onDateSelect}
        onEventUpdate={handleEventUpdate}
      />
    )
  } else {
    return (
      <DayView
        currentDate={currentDate}
        events={events}
        onDateSelect={onDateSelect}
        onEventUpdate={handleEventUpdate}
      />
    )
  }
}
