"use client"

import { Button } from "@/components/ui/button"
import { Moon, Sun, DollarSign } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export function Navbar() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/50">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-purple-500 via-purple-400 to-emerald-500 bg-clip-text text-transparent">
              DolarTracker AR
            </h1>
            <p className="text-xs text-muted-foreground">Cotizaciones en tiempo real</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {mounted && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="h-9 w-9 border-primary/20 hover:border-primary/40 hover:bg-primary/10"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-500" />
              ) : (
                <Moon className="h-4 w-4 text-purple-500" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
          )}
          <Button size="sm" className="hidden sm:flex bg-primary hover:bg-accent transition-all duration-300">
            Iniciar Sesión
          </Button>
        </div>
      </div>
    </header>
  )
}
