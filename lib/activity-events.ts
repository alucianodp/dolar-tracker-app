type ActivityEventListener = () => void

class ActivityEventEmitter {
  private listeners: ActivityEventListener[] = []

  subscribe(listener: ActivityEventListener) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  emit() {
    this.listeners.forEach((listener) => listener())
  }
}

export const activityEvents = new ActivityEventEmitter()
