"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChevronLeft, ChevronRight, Search, Settings, User } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import UserSettingsDialog from "./user-settings-dialog"

interface CalendarHeaderProps {
  currentDate: Date
  view: "day" | "week" | "month"
  onViewChange: (view: "day" | "week" | "month") => void
  onDateChange: (date: Date) => void
}

export default function CalendarHeader({ currentDate, view, onViewChange, onDateChange }: CalendarHeaderProps) {
  const router = useRouter()
  const supabase = createClient()
  const [settingsOpen, setSettingsOpen] = useState(false)

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  const goToPrevious = () => {
    const newDate = new Date(currentDate)
    if (view === "day") {
      newDate.setDate(newDate.getDate() - 1)
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() - 7)
    } else {
      newDate.setMonth(newDate.getMonth() - 1)
    }
    onDateChange(newDate)
  }

  const goToNext = () => {
    const newDate = new Date(currentDate)
    if (view === "day") {
      newDate.setDate(newDate.getDate() + 1)
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() + 7)
    } else {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    onDateChange(newDate)
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  const formatDate = () => {
    if (view === "month") {
      return currentDate.toLocaleDateString("es-ES", { month: "long", year: "numeric" })
    } else if (view === "week") {
      const weekStart = new Date(currentDate)
      weekStart.setDate(currentDate.getDate() - currentDate.getDay())
      return `Semana del ${weekStart.toLocaleDateString("es-ES")}`
    } else {
      return currentDate.toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    }
  }

  return (
    <>
      <header className="flex items-center justify-between border-b border-white/20 bg-white/30 backdrop-blur-xl px-6 py-4 dark:border-white/10 dark:bg-black/30">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Calendario</h1>
          <Button onClick={goToToday} variant="outline" size="sm" className="bg-white/50 dark:bg-white/10">
            Hoy
          </Button>
          <div className="flex items-center gap-2">
            <Button onClick={goToPrevious} variant="ghost" size="icon">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button onClick={goToNext} variant="ghost" size="icon">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
          <h2 className="text-lg font-medium capitalize text-gray-700 dark:text-gray-300">{formatDate()}</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Buscar..." className="w-64 bg-white/50 pl-9 dark:bg-white/10" />
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white/50 p-1 dark:bg-white/10">
            <Button variant={view === "day" ? "default" : "ghost"} size="sm" onClick={() => onViewChange("day")}>
              Día
            </Button>
            <Button variant={view === "week" ? "default" : "ghost"} size="sm" onClick={() => onViewChange("week")}>
              Semana
            </Button>
            <Button variant={view === "month" ? "default" : "ghost"} size="sm" onClick={() => onViewChange("month")}>
              Mes
            </Button>
          </div>

          <ThemeToggle />

          <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)}>
            <Settings className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white">
                  <User className="h-5 w-5" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleSignOut}>Cerrar Sesión</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <UserSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  )
}
