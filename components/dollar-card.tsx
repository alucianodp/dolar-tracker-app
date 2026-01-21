"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import { Line, LineChart, ResponsiveContainer } from "recharts"

interface DollarCardProps {
  title: string
  buy: number
  sell: number
  avg: number
  lastUpdate: string
  trend: "up" | "down"
  sparklineData: { value: number }[]
  color: string
  changePercent?: number
  currency?: "ARS" | "USD"
  isLoading?: boolean // Added loading state prop
}

export function DollarCard({
  title,
  buy,
  sell,
  avg,
  lastUpdate,
  trend,
  sparklineData,
  color,
  changePercent,
  currency = "ARS",
  isLoading = false, // Default to false
}: DollarCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : TrendingDown
  const isPositive = changePercent !== undefined && changePercent >= 0
  const changeColor = isPositive ? "text-emerald-500 dark:text-emerald-400" : "text-red-500 dark:text-red-400"

  const formatPrice = (value: number) => {
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <Card className="overflow-hidden relative group dark:glass-card glass-card-light hover:shadow-xl hover:shadow-primary/20 dark:hover:shadow-accent/20 transition-all duration-300 gradient-border">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          <TrendIcon
            className={`h-3.5 w-3.5 ${
              trend === "up" ? "text-emerald-500 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
            }`}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-2 pb-3">
        {isLoading ? (
          <div className="flex items-center justify-center h-24">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-baseline gap-1">
                  <span
                    className="text-2xl font-bold tabular-nums text-emerald-500 dark:text-emerald-400"
                    style={{ textShadow: "0 0 20px rgba(34, 197, 94, 0.3)" }}
                  >
                    ${formatPrice(avg)}
                  </span>
                </div>
                {changePercent !== undefined && (
                  <div className={`flex items-center gap-1 mt-1 ${changeColor}`}>
                    <TrendIcon className="h-3 w-3" />
                    <span className="text-xs font-semibold tabular-nums">
                      {isPositive ? "+" : ""}
                      {changePercent.toFixed(2)}%
                    </span>
                  </div>
                )}
              </div>

              <div className="h-10 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparklineData}>
                    <Line type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs border-t border-border/30 pt-2">
              <div className="flex items-center gap-3">
                <div>
                  <span className="text-muted-foreground">Compra </span>
                  <span className="font-semibold tabular-nums">${formatPrice(buy)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Venta </span>
                  <span className="font-semibold tabular-nums">${formatPrice(sell)}</span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-muted-foreground/70">Actualizado: {lastUpdate}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
