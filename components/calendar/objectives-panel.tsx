"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Objective, ObjectiveStatus } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { X, Plus, Trash2 } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { activityEvents } from "@/lib/activity-events"

interface ObjectivesPanelProps {
  onClose: () => void
}

export default function ObjectivesPanel({ onClose }: ObjectivesPanelProps) {
  const [objectives, setObjectives] = useState<Objective[]>([])
  const [newTitle, setNewTitle] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [newTargetDate, setNewTargetDate] = useState("")
  const supabase = createClient()

  useEffect(() => {
    loadObjectives()

    const channel = supabase
      .channel("objectives_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "objectives" }, () => {
        loadObjectives()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const loadObjectives = async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) return

    const { data, error } = await supabase
      .from("objectives")
      .select("*")
      .eq("user_id", user.user.id)
      .order("created_at", { ascending: false })

    if (!error && data) {
      setObjectives(data)
    }
  }

  const handleCreate = async () => {
    if (!newTitle.trim()) return

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) return

    const { error } = await supabase.from("objectives").insert({
      title: newTitle,
      description: newDescription,
      target_date: newTargetDate || null,
      user_id: user.user.id,
    })

    if (!error) {
      setNewTitle("")
      setNewDescription("")
      setNewTargetDate("")
      loadObjectives()
      activityEvents.emit()
    }
  }

  const handleDelete = async (id: string) => {
    await supabase.from("objectives").delete().eq("id", id)
  }

  const handleUpdateProgress = async (id: string, progress: number) => {
    const status: ObjectiveStatus = progress === 100 ? "completed" : "in_progress"
    await supabase.from("objectives").update({ progress, status }).eq("id", id)
  }

  const handleUpdateStatus = async (id: string, status: ObjectiveStatus) => {
    await supabase.from("objectives").update({ status }).eq("id", id)
  }

  const getStatusColor = (status: ObjectiveStatus) => {
    switch (status) {
      case "completed":
        return "text-green-600"
      case "in_progress":
        return "text-blue-600"
      case "on_hold":
        return "text-yellow-600"
      default:
        return "text-gray-600"
    }
  }

  const getStatusLabel = (status: ObjectiveStatus) => {
    switch (status) {
      case "completed":
        return "Completado"
      case "in_progress":
        return "En Progreso"
      case "on_hold":
        return "En Pausa"
      default:
        return "No Iniciado"
    }
  }

  return (
    <div className="w-96 border-l border-white/20 bg-white/30 backdrop-blur-xl flex flex-col">
      <div className="flex items-center justify-between border-b border-white/20 p-4">
        <h2 className="text-lg font-semibold text-gray-900">Objetivos</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="border-b border-white/20 p-4 space-y-3">
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Título del objetivo"
          className="bg-white/50"
        />
        <Textarea
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Descripción..."
          rows={2}
          className="bg-white/50"
        />
        <Input
          type="date"
          value={newTargetDate}
          onChange={(e) => setNewTargetDate(e.target.value)}
          className="bg-white/50"
        />
        <Button onClick={handleCreate} size="sm" className="w-full">
          <Plus className="h-4 w-4 mr-1" />
          Agregar Objetivo
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {objectives.map((objective) => (
            <div key={objective.id} className="rounded-lg bg-white/50 p-4 shadow-lg space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{objective.title}</h3>
                  {objective.description && <p className="text-sm text-gray-600 mt-1">{objective.description}</p>}
                </div>
                <button onClick={() => handleDelete(objective.id)} className="p-1 hover:bg-black/10 rounded">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Progreso</span>
                  <span className="font-semibold">{objective.progress}%</span>
                </div>
                <Progress value={objective.progress} className="h-2" />
                <Slider
                  value={[objective.progress]}
                  onValueChange={([value]) => handleUpdateProgress(objective.id, value)}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-between">
                <Select
                  value={objective.status}
                  onValueChange={(value) => handleUpdateStatus(objective.id, value as ObjectiveStatus)}
                >
                  <SelectTrigger className="w-[140px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_started">No Iniciado</SelectItem>
                    <SelectItem value="in_progress">En Progreso</SelectItem>
                    <SelectItem value="on_hold">En Pausa</SelectItem>
                    <SelectItem value="completed">Completado</SelectItem>
                  </SelectContent>
                </Select>

                {objective.target_date && (
                  <span className="text-xs text-gray-500">
                    {new Date(objective.target_date).toLocaleDateString("es-ES")}
                  </span>
                )}
              </div>

              <div className={`text-xs font-medium ${getStatusColor(objective.status)}`}>
                {getStatusLabel(objective.status)}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
