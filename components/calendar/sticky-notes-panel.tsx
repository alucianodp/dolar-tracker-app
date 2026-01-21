"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { StickyNote } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { X, Plus, Pin, Trash2 } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { activityEvents } from "@/lib/activity-events"

interface StickyNotesPanelProps {
  onClose: () => void
}

const STICKY_COLORS = [
  "#fbbf24", // yellow
  "#f472b6", // pink
  "#a78bfa", // purple
  "#34d399", // green
  "#60a5fa", // blue
]

export default function StickyNotesPanel({ onClose }: StickyNotesPanelProps) {
  const [notes, setNotes] = useState<StickyNote[]>([])
  const [newTitle, setNewTitle] = useState("")
  const [newContent, setNewContent] = useState("")
  const [newColor, setNewColor] = useState(STICKY_COLORS[0])
  const supabase = createClient()

  useEffect(() => {
    loadNotes()

    const channel = supabase
      .channel("sticky_notes_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "sticky_notes" }, () => {
        loadNotes()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const loadNotes = async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) return

    const { data, error } = await supabase
      .from("sticky_notes")
      .select("*")
      .eq("user_id", user.user.id)
      .order("created_at", { ascending: false })

    if (!error && data) {
      setNotes(data)
    }
  }

  const handleCreate = async () => {
    if (!newTitle.trim()) return

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) return

    const { error } = await supabase.from("sticky_notes").insert({
      title: newTitle,
      content: newContent,
      color: newColor,
      user_id: user.user.id,
    })

    if (!error) {
      setNewTitle("")
      setNewContent("")
      setNewColor(STICKY_COLORS[0])
      loadNotes()
      activityEvents.emit()
    }
  }

  const handleDelete = async (id: string) => {
    await supabase.from("sticky_notes").delete().eq("id", id)
  }

  const handleTogglePin = async (note: StickyNote) => {
    await supabase.from("sticky_notes").update({ is_pinned: !note.is_pinned }).eq("id", note.id)
  }

  return (
    <div className="w-80 border-l border-white/20 bg-white/30 backdrop-blur-xl flex flex-col">
      <div className="flex items-center justify-between border-b border-white/20 p-4">
        <h2 className="text-lg font-semibold text-gray-900">Notas Adhesivas</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="border-b border-white/20 p-4 space-y-3">
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Título de la nota"
          className="bg-white/50"
        />
        <Textarea
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Contenido..."
          rows={2}
          className="bg-white/50"
        />
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {STICKY_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setNewColor(c)}
                className={`h-6 w-6 rounded-full transition-transform ${
                  newColor === c ? "ring-2 ring-offset-2 ring-gray-900 scale-110" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <Button onClick={handleCreate} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            Agregar
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="rounded-lg p-3 shadow-lg" style={{ backgroundColor: note.color }}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{note.title}</h3>
                <div className="flex gap-1">
                  <button onClick={() => handleTogglePin(note)} className="p-1 hover:bg-black/10 rounded">
                    <Pin className={`h-4 w-4 ${note.is_pinned ? "fill-gray-900" : ""}`} />
                  </button>
                  <button onClick={() => handleDelete(note.id)} className="p-1 hover:bg-black/10 rounded">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {note.content && <p className="text-sm text-gray-800 whitespace-pre-wrap">{note.content}</p>}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
