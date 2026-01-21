"use client"

import { Navbar } from "@/components/navbar"
import { DollarCard } from "@/components/dollar-card"
import { HistoricTable, type HistoricData } from "@/components/historic-table"
import { CurrencyCalculator } from "@/components/currency-calculator"
import { AlertsSection } from "@/components/alerts-section"
import { Sidebar } from "@/components/sidebar"
import { LeftSidebar } from "@/components/left-sidebar"
import { useEffect, useState } from "react"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"

const generateSparklineData = (currentValue: number, historicValues: number[] = []) => {
  if (historicValues.length > 0) {
    // Usar últimos 20 valores históricos
    return historicValues.slice(-20).map((value) => ({ value }))
  }

  // Fallback: generar datos simulados
  return Array.from({ length: 20 }, (_, i) => ({
    value: currentValue + (Math.random() - 0.5) * 50,
  }))
}

interface RateData {
  buy: number
  sell: number
  avg: number
  update: string
}

interface RatesResponse {
  oficial?: RateData
  blue?: RateData
  ccl?: RateData
  mep?: RateData
  cripto?: RateData
}

interface CryptoData {
  BTC: number // Changed from btc to BTC to match API response
  ETH: number // Changed from eth to ETH to match API response
  lastUpdate: string
}

export default function Home() {
  const [dollarData, setDollarData] = useState({
    oficial: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "up" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
    blue: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "up" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
    ccl: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "down" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
    mep: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "up" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
    cripto: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "up" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
    btc: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "up" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
    eth: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "up" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
    meli: {
      buy: 0,
      sell: 0,
      avg: 0,
      trend: "up" as const,
      sparkline: [] as { value: number }[],
      changePercent: 0,
    },
  })

  const [historicData, setHistoricData] = useState<HistoricData[]>([])
  const [lastUpdate, setLastUpdate] = useState("")
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const { toast } = useToast()

  const fetchData = async () => {
    try {
      console.log("[v0] Fetching rates...")

      // Fetch de cotizaciones actuales
      const ratesResponse = await fetch("/api/rates")

      if (!ratesResponse.ok) {
        throw new Error(`Rates API error: ${ratesResponse.status}`)
      }

      const ratesData: RatesResponse = await ratesResponse.json()

      console.log("[v0] Rates data:", ratesData)

      const cryptoResponse = await fetch("/api/crypto")
      let cryptoData: CryptoData = { BTC: 0, ETH: 0, lastUpdate: "" } // Updated default values

      if (cryptoResponse.ok) {
        cryptoData = await cryptoResponse.json()
        console.log("[v0] Crypto data:", cryptoData)
      }

      // Fetch de datos históricos
      const historicResponse = await fetch("/api/historical?days=30")

      let historicData: HistoricData[] = []

      if (historicResponse.ok) {
        const historicJson = await historicResponse.json()

        // Verificar si es un array válido
        if (Array.isArray(historicJson)) {
          historicData = historicJson
          console.log("[v0] Historic data count:", historicData.length)
        } else {
          console.error("[v0] Historic data is not an array:", historicJson)
        }
      } else {
        console.error("[v0] Historic API failed:", historicResponse.status)
      }

      // Actualizar estado con datos reales
      if (ratesData.oficial && ratesData.blue && ratesData.ccl && ratesData.mep) {
        const blueHistoric = historicData.length > 0 ? historicData.map((d) => d.blueBuy) : []
        const oficialHistoric = historicData.length > 0 ? historicData.map((d) => d.oficialBuy) : []
        const cclHistoric = historicData.length > 0 ? historicData.map((d) => d.cclBuy) : []
        const mepHistoric = historicData.length > 0 ? historicData.map((d) => d.mepBuy) : []

        // Calcular tendencia comparando con valor anterior
        const blueTrend =
          historicData.length > 1 ? (ratesData.blue.avg > historicData[1].blueBuy ? "up" : "down") : "up"
        const oficialTrend =
          historicData.length > 1 ? (ratesData.oficial.avg > historicData[1].oficialBuy ? "up" : "down") : "up"

        const calculateChangePercent = (current: number, previous: number) => {
          if (previous === 0) return 0
          return ((current - previous) / previous) * 100
        }

        const blueChangePercent =
          historicData.length > 1 ? calculateChangePercent(ratesData.blue.avg, historicData[1].blueBuy) : 0

        const oficialChangePercent =
          historicData.length > 1 ? calculateChangePercent(ratesData.oficial.avg, historicData[1].oficialBuy) : 0

        const cclChangePercent =
          historicData.length > 1 ? calculateChangePercent(ratesData.ccl.avg, historicData[1].cclBuy) : 0

        const mepChangePercent =
          historicData.length > 1 ? calculateChangePercent(ratesData.mep.avg, historicData[1].mepBuy) : 0

        const criptoAvg = ratesData.cripto ? ratesData.cripto.avg : 0
        const btcInUSD = cryptoData.BTC // Direct USD price from CoinGecko
        const ethInUSD = cryptoData.ETH // Direct USD price from CoinGecko
        const meliPrice = 2180.5 // Placeholder - precio de MELI en USD

        setDollarData({
          oficial: {
            buy: ratesData.oficial.buy,
            sell: ratesData.oficial.sell,
            avg: ratesData.oficial.avg,
            trend: oficialTrend as "up" | "down",
            sparkline: generateSparklineData(ratesData.oficial.avg, oficialHistoric),
            changePercent: oficialChangePercent,
          },
          blue: {
            buy: ratesData.blue.buy,
            sell: ratesData.blue.sell,
            avg: ratesData.blue.avg,
            trend: blueTrend as "up" | "down",
            sparkline: generateSparklineData(ratesData.blue.avg, blueHistoric),
            changePercent: blueChangePercent,
          },
          ccl: {
            buy: ratesData.ccl.buy,
            sell: ratesData.ccl.sell,
            avg: ratesData.ccl.avg,
            trend: "up",
            sparkline: generateSparklineData(ratesData.ccl.avg, cclHistoric),
            changePercent: cclChangePercent,
          },
          mep: {
            buy: ratesData.mep.buy,
            sell: ratesData.mep.sell,
            avg: ratesData.mep.avg,
            trend: "up",
            sparkline: generateSparklineData(ratesData.mep.avg, mepHistoric),
            changePercent: mepChangePercent,
          },
          cripto: {
            buy: ratesData.cripto?.buy || 0,
            sell: ratesData.cripto?.sell || 0,
            avg: criptoAvg,
            trend: "up",
            sparkline: generateSparklineData(criptoAvg),
            changePercent: 0.5,
          },
          btc: {
            buy: btcInUSD,
            sell: btcInUSD,
            avg: btcInUSD,
            trend: "up",
            sparkline: generateSparklineData(btcInUSD),
            changePercent: 2.3,
          },
          eth: {
            buy: ethInUSD,
            sell: ethInUSD,
            avg: ethInUSD,
            trend: "up",
            sparkline: generateSparklineData(ethInUSD),
            changePercent: 1.8,
          },
          meli: {
            buy: meliPrice,
            sell: meliPrice,
            avg: meliPrice,
            trend: "up",
            sparkline: generateSparklineData(meliPrice),
            changePercent: -0.4,
          },
        })

        if (historicData.length > 0) {
          setHistoricData(historicData)
        }

        // Actualizar timestamp de última actualización
        const updateDate = new Date(ratesData.blue.update)
        setLastUpdate(
          updateDate.toLocaleTimeString("es-AR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        )
      }

      setLoading(false)
    } catch (error) {
      console.error("[v0] Error fetching data:", error)
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    const interval = setInterval(fetchData, 300000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    toast({
      title: "Actualizando...",
      description: "Obteniendo las últimas cotizaciones",
    })

    await fetchData()

    setLastUpdate(
      new Date().toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    )

    setRefreshing(false)
    toast({
      title: "Cotizaciones actualizadas",
      description: `Última actualización: ${new Date().toLocaleTimeString("es-AR", {
        hour: "2-digit",
        minute: "2-digit",
      })}`,
    })
  }

  const rates = {
    blue: dollarData.blue.avg,
    oficial: dollarData.oficial.avg,
    ccl: dollarData.ccl.avg,
    mep: dollarData.mep.avg,
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Cargando cotizaciones...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="px-4 py-8 max-w-[1800px] mx-auto">
        <div className="flex gap-4 xl:gap-6">
          <LeftSidebar />

          <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 flex-1 min-w-0">
            <main className="flex-1 space-y-10 min-w-0">
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-balance bg-gradient-to-r from-purple-600 via-purple-500 to-emerald-500 bg-clip-text text-transparent">
                      Cotizaciones del Dólar
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">Actualizado en tiempo real</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="gap-2 bg-transparent border-primary/30 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300"
                  >
                    <RefreshCw className={`h-4 w-4 text-primary ${refreshing ? "animate-spin" : ""}`} />
                    <span className="hidden sm:inline">Actualizar ahora</span>
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <DollarCard
                    title="Dólar Oficial"
                    buy={dollarData.oficial.buy}
                    sell={dollarData.oficial.sell}
                    avg={dollarData.oficial.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.oficial.trend}
                    sparklineData={dollarData.oficial.sparkline}
                    color="hsl(var(--chart-1))"
                    changePercent={dollarData.oficial.changePercent}
                    isLoading={refreshing}
                  />
                  <DollarCard
                    title="Dólar Blue"
                    buy={dollarData.blue.buy}
                    sell={dollarData.blue.sell}
                    avg={dollarData.blue.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.blue.trend}
                    sparklineData={dollarData.blue.sparkline}
                    color="hsl(var(--chart-2))"
                    changePercent={dollarData.blue.changePercent}
                    isLoading={refreshing}
                  />
                  <DollarCard
                    title="Dólar CCL"
                    buy={dollarData.ccl.buy}
                    sell={dollarData.ccl.sell}
                    avg={dollarData.ccl.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.ccl.trend}
                    sparklineData={dollarData.ccl.sparkline}
                    color="hsl(var(--chart-3))"
                    changePercent={dollarData.ccl.changePercent}
                    isLoading={refreshing}
                  />
                  <DollarCard
                    title="Dólar MEP"
                    buy={dollarData.mep.buy}
                    sell={dollarData.mep.sell}
                    avg={dollarData.mep.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.mep.trend}
                    sparklineData={dollarData.mep.sparkline}
                    color="hsl(var(--chart-4))"
                    changePercent={dollarData.mep.changePercent}
                    isLoading={refreshing}
                  />
                  <DollarCard
                    title="Dólar Cripto"
                    buy={dollarData.cripto.buy}
                    sell={dollarData.cripto.sell}
                    avg={dollarData.cripto.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.cripto.trend}
                    sparklineData={dollarData.cripto.sparkline}
                    color="hsl(var(--chart-5))"
                    changePercent={dollarData.cripto.changePercent}
                    isLoading={refreshing}
                  />
                  <DollarCard
                    title="Bitcoin (BTC)"
                    buy={dollarData.btc.buy}
                    sell={dollarData.btc.sell}
                    avg={dollarData.btc.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.btc.trend}
                    sparklineData={dollarData.btc.sparkline}
                    color="#f7931a"
                    changePercent={dollarData.btc.changePercent}
                    currency="USD"
                    isLoading={refreshing}
                  />
                  <DollarCard
                    title="Ethereum (ETH)"
                    buy={dollarData.eth.buy}
                    sell={dollarData.eth.sell}
                    avg={dollarData.eth.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.eth.trend}
                    sparklineData={dollarData.eth.sparkline}
                    color="#627eea"
                    changePercent={dollarData.eth.changePercent}
                    currency="USD"
                    isLoading={refreshing}
                  />
                  <DollarCard
                    title="MELI (NASDAQ)"
                    buy={dollarData.meli.buy}
                    sell={dollarData.meli.sell}
                    avg={dollarData.meli.avg}
                    lastUpdate={lastUpdate}
                    trend={dollarData.meli.trend}
                    sparklineData={dollarData.meli.sparkline}
                    color="#ffe600"
                    changePercent={dollarData.meli.changePercent}
                    currency="USD"
                    isLoading={refreshing}
                  />
                </div>
              </section>

              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-600 to-emerald-500 bg-clip-text text-transparent">
                    Calculadora de Conversión
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">Convierte entre ARS y USD con diferentes tasas</p>
                </div>
                <CurrencyCalculator rates={rates} />
              </section>

              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-600 to-emerald-500 bg-clip-text text-transparent">
                    Histórico de Cotizaciones
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">Evolución de precios en los últimos 30 días</p>
                </div>
                <div className="rounded-xl border border-border/50 bg-background/40 backdrop-blur-xl overflow-hidden">
                  <div className="p-4">
                    <HistoricTable data={historicData} />
                  </div>
                </div>
              </section>

              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-600 to-emerald-500 bg-clip-text text-transparent">
                    Configura tus Alertas
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Recibe notificaciones cuando el precio alcance tu objetivo
                  </p>
                </div>
                <AlertsSection />
              </section>
            </main>

            <aside className="w-full lg:w-[320px] xl:w-[380px] lg:sticky lg:top-8 lg:self-start shrink-0">
              <Sidebar />
            </aside>
          </div>
        </div>
      </div>

      <Toaster />
    </div>
  )
}
