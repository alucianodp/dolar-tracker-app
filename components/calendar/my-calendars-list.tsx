"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Calendar } from "@/lib/types"
import { Checkbox } from "@/components/ui/checkbox"

export default function MyCalendarsList() {
  const [calendars, setCalendars] = useState<Calendar[]>([])
  const supabase = createClient()

  useEffect(() => {
    loadCalendars()
  }, [])

  const loadCalendars = async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) return

    const { data, error } = await supabase.from("calendars").select("*").eq("user_id", user.user.id)

    if (!error && data) {
      setCalendars(data)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Mis Calendarios</h3>
      <div className="flex flex-col gap-2">
        {calendars.map((calendar) => (
          <div key={calendar.id} className="flex items-center gap-2">
            <Checkbox id={calendar.id} defaultChecked />
            <label
              htmlFor={calendar.id}
              className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
            >
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: calendar.color }} />
              {calendar.name}
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}
