"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowRight, CreditCard, Crown, Mail, Facebook, Twitter, Instagram, Linkedin } from "lucide-react"

export function Sidebar() {
  return (
    <aside className="space-y-6">
      {/* Artículos recomendados */}
      <Card className="glass-card dark:glass-card border-gradient overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">
            Artículos Recomendados
          </CardTitle>
          <CardDescription>Consejos y guías para tus finanzas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <a
            href="#"
            className="flex items-center justify-between p-3 rounded-lg hover:bg-emerald-500/10 transition-all duration-300 group border border-transparent hover:border-emerald-500/30"
          >
            <span className="text-sm font-medium group-hover:text-emerald-500 transition-colors">
              Cómo ahorrar en dólar blue
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
          </a>
          <a
            href="#"
            className="flex items-center justify-between p-3 rounded-lg hover:bg-emerald-500/10 transition-all duration-300 group border border-transparent hover:border-emerald-500/30"
          >
            <span className="text-sm font-medium group-hover:text-emerald-500 transition-colors">
              Guía para freelancers USD
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
          </a>
          <a
            href="#"
            className="flex items-center justify-between p-3 rounded-lg hover:bg-emerald-500/10 transition-all duration-300 group border border-transparent hover:border-emerald-500/30"
          >
            <span className="text-sm font-medium group-hover:text-emerald-500 transition-colors">
              Inversiones en cripto argentinas
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
          </a>
        </CardContent>
      </Card>

      {/* Promociones / Afiliados */}
      <Card className="glass-card dark:glass-card border-gradient overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">
            Promociones
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative h-32 rounded-lg bg-gradient-to-br from-purple-600 via-purple-500 to-emerald-500 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <CreditCard className="h-16 w-16 text-white/80" />
            </div>
            <div className="absolute inset-0 bg-black/20" />
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Mejores tarjetas prepagas</h4>
            <p className="text-xs text-muted-foreground">Carga dólares sin comisiones ocultas</p>
            <Button className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-emerald-500 transition-all duration-300">
              Ver más
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Suscripción Premium */}
      <Card className="glass-card dark:glass-card border-gradient overflow-hidden bg-gradient-to-br from-purple-500/10 to-emerald-500/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            <CardTitle className="text-lg bg-gradient-to-r from-yellow-500 to-yellow-400 bg-clip-text text-transparent">
              Premium
            </CardTitle>
          </div>
          <CardDescription>Acceso completo y sin límites</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5">✓</span>
              <span>Alertas por email en tiempo real</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5">✓</span>
              <span>Histórico completo de cotizaciones</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5">✓</span>
              <span>Análisis y predicciones exclusivas</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 mt-0.5">✓</span>
              <span>Sin publicidad</span>
            </li>
          </ul>
          <div className="pt-2">
            <p className="text-2xl font-bold text-emerald-500 mb-1">ARS 600/mes</p>
            <Button className="w-full bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-400 hover:to-emerald-400 text-black font-semibold transition-all duration-300">
              Suscribirme ahora
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Newsletter y Redes Sociales */}
      <Card className="glass-card dark:glass-card border-gradient overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">
            Mantente Informado
          </CardTitle>
          <CardDescription>Recibe actualizaciones en tu email</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input type="email" placeholder="tu@email.com" className="flex-1 focus:ring-purple-500" />
            <Button
              size="icon"
              className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-emerald-500 transition-all duration-300"
            >
              <Mail className="h-4 w-4" />
            </Button>
          </div>
          <div className="pt-2">
            <p className="text-xs text-muted-foreground mb-3">Síguenos en redes sociales</p>
            <div className="flex gap-2">
              <Button
                size="icon"
                variant="outline"
                className="hover:bg-purple-500/10 hover:border-purple-500/50 transition-all bg-transparent"
              >
                <Facebook className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="hover:bg-purple-500/10 hover:border-purple-500/50 transition-all bg-transparent"
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="hover:bg-purple-500/10 hover:border-purple-500/50 transition-all bg-transparent"
              >
                <Instagram className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="hover:bg-purple-500/10 hover:border-purple-500/50 transition-all bg-transparent"
              >
                <Linkedin className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </aside>
  )
}
