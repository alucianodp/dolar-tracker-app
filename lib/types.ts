export type EventType = "task" | "meeting" | "note" | "objective"

export type EventStatus = "active" | "completed" | "failed" | "deleted"

export type ObjectiveStatus = "not_started" | "in_progress" | "completed" | "on_hold"

export interface Profile {
  id: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
  created_at: string
}

export interface Calendar {
  id: string
  name: string
  color: string
  user_id: string
  created_at: string
}

export interface Event {
  id: string
  title: string
  description: string | null
  start_time: string
  end_time: string
  all_day: boolean
  color: string
  type: EventType
  calendar_id: string | null
  user_id: string
  created_at: string
  updated_at: string
  creator_name?: string | null
  status?: EventStatus
}

export interface StickyNote {
  id: string
  title: string
  content: string | null
  color: string
  position_x: number
  position_y: number
  user_id: string
  event_id: string | null
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export interface Objective {
  id: string
  title: string
  description: string | null
  progress: number
  target_date: string | null
  user_id: string
  event_id: string | null
  status: ObjectiveStatus
  created_at: string
  updated_at: string
}

export interface EventHistory {
  id: string
  event_id: string
  title: string
  description: string | null
  type: EventType
  color: string
  start_time: string
  end_time: string
  status: "completed" | "failed" | "deleted"
  user_id: string
  created_at: string
}
