"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

interface MiniCalendarProps {
  currentDate: Date
  onDateSelect: (date: Date) => void
}

export default function MiniCalendar({ currentDate, onDateSelect }: MiniCalendarProps) {
  const [displayMonth, setDisplayMonth] = useState(new Date())

  const daysInMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 0).getDate()

  const firstDayOfMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1).getDay()

  const previousMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1))
  }

  const nextMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1))
  }

  const isToday = (day: number) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      displayMonth.getMonth() === today.getMonth() &&
      displayMonth.getFullYear() === today.getFullYear()
    )
  }

  const isSelected = (day: number) => {
    return (
      day === currentDate.getDate() &&
      displayMonth.getMonth() === currentDate.getMonth() &&
      displayMonth.getFullYear() === currentDate.getFullYear()
    )
  }

  return (
    <div className="rounded-lg bg-white/40 dark:bg-gray-800/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold capitalize text-gray-900 dark:text-gray-100">
          {displayMonth.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}
        </h3>
        <div className="flex gap-1">
          <Button onClick={previousMonth} variant="ghost" size="icon" className="h-6 w-6">
            <ChevronLeft className="h-3 w-3" />
          </Button>
          <Button onClick={nextMonth} variant="ghost" size="icon" className="h-6 w-6">
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {["D", "L", "M", "X", "J", "V", "S"].map((day) => (
          <div key={day} className="text-xs font-medium text-gray-600 dark:text-gray-400">
            {day}
          </div>
        ))}
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          return (
            <button
              key={day}
              onClick={() => {
                const newDate = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day)
                onDateSelect(newDate)
              }}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition-colors ${
                isToday(day)
                  ? "bg-blue-500 font-bold text-white"
                  : isSelected(day)
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200"
                    : "hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
