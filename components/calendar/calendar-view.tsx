"use client"

import { useState } from "react"
import CalendarHeader from "./calendar-header"
import CalendarSidebar from "./calendar-sidebar"
import CalendarGrid from "./calendar-grid"
import CreateEventDialog from "./create-event-dialog"
import StickyNotesPanel from "./sticky-notes-panel"
import ObjectivesPanel from "./objectives-panel"
import EventRegistryPanel from "./event-registry-panel"
import AlarmsPanel from "./alarms-panel"
import KanbanBoardPanel from "./kanban-board-panel"

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<"day" | "week" | "month">("month")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showStickies, setShowStickies] = useState(false)
  const [showObjectives, setShowObjectives] = useState(false)
  const [showEventRegistry, setShowEventRegistry] = useState(false)
  const [showAlarms, setShowAlarms] = useState(false)
  const [showKanban, setShowKanban] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleEventCreated = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <CalendarSidebar
        currentDate={currentDate}
        onDateSelect={setCurrentDate}
        onCreateClick={() => setIsCreateDialogOpen(true)}
        onShowStickies={() => setShowStickies(!showStickies)}
        onShowObjectives={() => setShowObjectives(!showObjectives)}
        onShowEventRegistry={() => setShowEventRegistry(!showEventRegistry)}
        onShowAlarms={() => setShowAlarms(!showAlarms)}
        onShowKanban={() => setShowKanban(!showKanban)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <CalendarHeader currentDate={currentDate} view={view} onViewChange={setView} onDateChange={setCurrentDate} />

        {/* Calendar Grid */}
        <CalendarGrid
          currentDate={currentDate}
          view={view}
          onDateSelect={(date) => {
            setSelectedDate(date)
            setIsCreateDialogOpen(true)
          }}
          refreshTrigger={refreshTrigger}
        />
      </div>

      {/* Sticky Notes Panel */}
      {showStickies && <StickyNotesPanel onClose={() => setShowStickies(false)} />}

      {/* Objectives Panel */}
      {showObjectives && <ObjectivesPanel onClose={() => setShowObjectives(false)} />}

      {/* Event Registry Panel */}
      {showEventRegistry && <EventRegistryPanel onClose={() => setShowEventRegistry(false)} />}

      {showAlarms && <AlarmsPanel onClose={() => setShowAlarms(false)} />}

      {/* Kanban Board Panel */}
      {showKanban && <KanbanBoardPanel onClose={() => setShowKanban(false)} />}

      {/* Create Event Dialog */}
      <CreateEventDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        selectedDate={selectedDate}
        onEventCreated={handleEventCreated}
      />
    </div>
  )
}
