"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  TrendingUp,
  Calculator,
  History,
  Bell,
  BookOpen,
  Settings,
  CreditCard,
  BarChart3,
} from "lucide-react"

const menuItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Cotizaciones",
    href: "#cotizaciones",
    icon: TrendingUp,
  },
  {
    title: "Calculadora",
    href: "#calculadora",
    icon: Calculator,
  },
  {
    title: "Histórico",
    href: "#historico",
    icon: History,
  },
  {
    title: "Alertas",
    href: "#alertas",
    icon: Bell,
  },
  {
    title: "Análisis",
    href: "#analisis",
    icon: BarChart3,
  },
  {
    title: "Educación",
    href: "#educacion",
    icon: BookOpen,
  },
  {
    title: "Premium",
    href: "#premium",
    icon: CreditCard,
  },
  {
    title: "Configuración",
    href: "#configuracion",
    icon: Settings,
  },
]

export function LeftSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 sticky top-8 self-start hidden lg:block">
      <nav className="space-y-2 rounded-xl border border-border/50 bg-background/40 backdrop-blur-xl p-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Navegación</h3>
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300",
                "hover:bg-gradient-to-r hover:from-purple-500/10 hover:to-emerald-500/10",
                "hover:border-l-4 hover:border-l-emerald-500",
                "group relative overflow-hidden",
                isActive
                  ? "bg-gradient-to-r from-purple-500/20 to-emerald-500/20 border-l-4 border-l-emerald-500 text-emerald-500"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-transform duration-300 group-hover:scale-110",
                  isActive ? "text-emerald-500" : "",
                )}
              />
              <span className={cn("font-medium", isActive ? "text-emerald-500" : "")}>{item.title}</span>

              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-emerald-500/5 animate-pulse" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Quick Stats Card */}
      <div className="mt-4 rounded-xl border border-border/50 bg-background/40 backdrop-blur-xl p-4">
        <h3 className="text-sm font-semibold mb-3 bg-gradient-to-r from-purple-600 to-emerald-500 bg-clip-text text-transparent">
          Estadísticas Rápidas
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Visitas hoy</span>
            <span className="text-sm font-bold text-emerald-500">1,247</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Alertas activas</span>
            <span className="text-sm font-bold text-purple-500">3</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Variación Blue</span>
            <span className="text-sm font-bold text-emerald-500">+2.3%</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
