"use client"

import { Button } from "@/components/ui/button"
import { Plus, StickyNote, Target, ClipboardList, Bell, Kanban } from "lucide-react"
import MiniCalendar from "./mini-calendar"
import MyCalendarsList from "./my-calendars-list"
import ActivityFeed from "./activity-feed"

interface CalendarSidebarProps {
  currentDate: Date
  onDateSelect: (date: Date) => void
  onCreateClick: () => void
  onShowStickies: () => void
  onShowObjectives: () => void
  onShowEventRegistry: () => void
  onShowAlarms: () => void
  onShowKanban: () => void // Added Kanban handler
}

export default function CalendarSidebar({
  currentDate,
  onDateSelect,
  onCreateClick,
  onShowStickies,
  onShowObjectives,
  onShowEventRegistry,
  onShowAlarms,
  onShowKanban, // Added Kanban prop
}: CalendarSidebarProps) {
  return (
    <aside className="w-64 border-r border-white/20 bg-white/20 backdrop-blur-xl dark:bg-gray-900/40 dark:border-gray-700/50 p-4 flex flex-col gap-6">
      <Button onClick={onCreateClick} className="w-full bg-blue-500 hover:bg-blue-600 text-white shadow-lg">
        <Plus className="mr-2 h-4 w-4" />
        Crear
      </Button>

      <MiniCalendar currentDate={currentDate} onDateSelect={onDateSelect} />

      <div className="flex flex-col gap-2">
        <Button
          onClick={onShowStickies}
          variant="ghost"
          className="w-full justify-start dark:hover:bg-gray-800 dark:text-gray-200"
        >
          <StickyNote className="mr-2 h-4 w-4" />
          Notas Adhesivas
        </Button>
        <Button
          onClick={onShowEventRegistry}
          variant="ghost"
          className="w-full justify-start dark:hover:bg-gray-800 dark:text-gray-200"
        >
          <ClipboardList className="mr-2 h-4 w-4" />
          Registro de Eventos
        </Button>
        <Button
          onClick={onShowObjectives}
          variant="ghost"
          className="w-full justify-start dark:hover:bg-gray-800 dark:text-gray-200"
        >
          <Target className="mr-2 h-4 w-4" />
          Objetivos
        </Button>
        <Button
          onClick={onShowAlarms}
          variant="ghost"
          className="w-full justify-start dark:hover:bg-gray-800 dark:text-gray-200"
        >
          <Bell className="mr-2 h-4 w-4" />
          Alarmas
        </Button>
        <Button
          onClick={onShowKanban}
          variant="ghost"
          className="w-full justify-start dark:hover:bg-gray-800 dark:text-gray-200"
        >
          <Kanban className="mr-2 h-4 w-4" />
          Tablero Kanban
        </Button>
      </div>

      <MyCalendarsList />

      <ActivityFeed />
    </aside>
  )
}
