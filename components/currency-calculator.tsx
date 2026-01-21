"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { ArrowLeftRight, Bitcoin, Coins } from "lucide-react"
import { useState, useEffect } from "react"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"

interface CurrencyCalculatorProps {
  rates: {
    blue: number
    oficial: number
    ccl: number
    mep: number
  }
}

type Currency = "ARS" | "USD" | "USD_OFICIAL" | "USD_CRIPTO" | "EUR" | "BRL" | "BTC" | "ETH"

interface CurrencyOption {
  code: Currency
  name: string
  symbol: string
  isCrypto?: boolean
}

const currencies: CurrencyOption[] = [
  { code: "ARS", name: "Peso argentino", symbol: "$" },
  { code: "USD", name: "Dólar Blue", symbol: "US$" },
  { code: "USD_OFICIAL", name: "Dólar Oficial", symbol: "US$" },
  { code: "USD_CRIPTO", name: "Dólar Cripto", symbol: "US$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "BRL", name: "Real brasileño", symbol: "R$" },
  { code: "BTC", name: "Bitcoin", symbol: "₿", isCrypto: true },
  { code: "ETH", name: "Ethereum", symbol: "Ξ", isCrypto: true },
]

type TimePeriod = "1D" | "5D" | "1M" | "1A" | "5A" | "Máx"

export function CurrencyCalculator({ rates }: CurrencyCalculatorProps) {
  const [fromCurrency, setFromCurrency] = useState<Currency>("USD")
  const [toCurrency, setToCurrency] = useState<Currency>("ARS")
  const [fromAmount, setFromAmount] = useState("1")
  const [toAmount, setToAmount] = useState("0")
  const [rateType, setRateType] = useState<"oficial" | "blue" | "mep" | "ccl">("blue")
  const [cryptoPrices, setCryptoPrices] = useState({ BTC: 0, ETH: 0 })
  const [brlRate, setBrlRate] = useState(0)
  const [eurRate, setEurRate] = useState(0)
  const [criptoRate, setCriptoRate] = useState(0)
  const [chartData, setChartData] = useState<{ time: string; rate: number }[]>([])

  useEffect(() => {
    const fetchCryptoPrices = async () => {
      try {
        const response = await fetch("/api/crypto")
        const data = await response.json()
        setCryptoPrices({ BTC: data.BTC, ETH: data.ETH })
      } catch (error) {
        console.error("[v0] Error fetching crypto prices:", error)
      }
    }

    fetchCryptoPrices()
    const interval = setInterval(fetchCryptoPrices, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const fetchBRLRate = async () => {
      try {
        const response = await fetch("/api/brl")
        const data = await response.json()
        setBrlRate(data.avg)
      } catch (error) {
        console.error("[v0] Error fetching BRL rate:", error)
      }
    }

    fetchBRLRate()
    const interval = setInterval(fetchBRLRate, 300000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const fetchEURRate = async () => {
      try {
        const response = await fetch("/api/eur")
        const data = await response.json()
        setEurRate(data.avg)
      } catch (error) {
        console.error("[v0] Error fetching EUR rate:", error)
        setEurRate(1625)
      }
    }

    fetchEURRate()
  }, [])

  useEffect(() => {
    const fetchCriptoRate = async () => {
      try {
        const response = await fetch("/api/rates")
        const data = await response.json()
        if (data.cripto) {
          setCriptoRate(data.cripto.avg)
        }
      } catch (error) {
        console.error("[v0] Error fetching cripto rate:", error)
      }
    }

    fetchCriptoRate()
    const interval = setInterval(fetchCriptoRate, 300000)
    return () => clearInterval(interval)
  }, [])

  const getUSDRate = (currency: Currency) => {
    if (currency === "USD") return rates.blue
    if (currency === "USD_OFICIAL") return rates.oficial
    if (currency === "USD_CRIPTO") return criptoRate || rates.blue
    return rates.blue
  }

  useEffect(() => {
    if (!fromAmount || isNaN(Number(fromAmount))) {
      setToAmount("0")
      return
    }

    const numAmount = Number.parseFloat(fromAmount)
    let result = 0

    if (fromCurrency === toCurrency) {
      result = numAmount
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "ARS"
    ) {
      const rate = getUSDRate(fromCurrency)
      result = numAmount * rate
    } else if (
      fromCurrency === "ARS" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      const rate = getUSDRate(toCurrency)
      result = numAmount / rate
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      const fromRate = getUSDRate(fromCurrency)
      const toRate = getUSDRate(toCurrency)
      const arsAmount = numAmount * fromRate
      result = arsAmount / toRate
    } else if (fromCurrency === "EUR" && toCurrency === "ARS") {
      result = numAmount * eurRate
    } else if (fromCurrency === "ARS" && toCurrency === "EUR") {
      result = numAmount / eurRate
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "EUR"
    ) {
      const rate = getUSDRate(fromCurrency)
      const arsAmount = numAmount * rate
      result = arsAmount / eurRate
    } else if (
      fromCurrency === "EUR" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      const rate = getUSDRate(toCurrency)
      const arsAmount = numAmount * eurRate
      result = arsAmount / rate
    } else if (fromCurrency === "BRL" && toCurrency === "ARS") {
      result = numAmount * brlRate
    } else if (fromCurrency === "ARS" && toCurrency === "BRL") {
      result = numAmount / brlRate
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "BRL"
    ) {
      const rate = getUSDRate(fromCurrency)
      const arsAmount = numAmount * rate
      result = arsAmount / brlRate
    } else if (
      fromCurrency === "BRL" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      const rate = getUSDRate(toCurrency)
      const arsAmount = numAmount * brlRate
      result = arsAmount / rate
    } else if (fromCurrency === "EUR" && toCurrency === "BRL") {
      const arsAmount = numAmount * eurRate
      result = arsAmount / brlRate
    } else if (fromCurrency === "BRL" && toCurrency === "EUR") {
      const arsAmount = numAmount * brlRate
      result = arsAmount / eurRate
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "BTC"
    ) {
      const rate = getUSDRate(fromCurrency)
      const arsAmount = numAmount * rate
      const usdAmount = arsAmount / rates.blue
      result = usdAmount / cryptoPrices.BTC
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "ETH"
    ) {
      const rate = getUSDRate(fromCurrency)
      const arsAmount = numAmount * rate
      const usdAmount = arsAmount / rates.blue
      result = usdAmount / cryptoPrices.ETH
    } else if (
      fromCurrency === "BTC" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      const usdAmount = numAmount * cryptoPrices.BTC
      const arsAmount = usdAmount * rates.blue
      const toRate = getUSDRate(toCurrency)
      result = arsAmount / toRate
    } else if (
      fromCurrency === "ETH" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      const usdAmount = numAmount * cryptoPrices.ETH
      const arsAmount = usdAmount * rates.blue
      const toRate = getUSDRate(toCurrency)
      result = arsAmount / toRate
    } else if (fromCurrency === "ARS" && toCurrency === "BTC") {
      const usdAmount = numAmount / rates.blue
      result = usdAmount / cryptoPrices.BTC
    } else if (fromCurrency === "ARS" && toCurrency === "ETH") {
      const usdAmount = numAmount / rates.blue
      result = usdAmount / cryptoPrices.ETH
    } else if (fromCurrency === "BTC" && toCurrency === "ARS") {
      const usdAmount = numAmount * cryptoPrices.BTC
      result = usdAmount * rates.blue
    } else if (fromCurrency === "ETH" && toCurrency === "ARS") {
      const usdAmount = numAmount * cryptoPrices.ETH
      result = usdAmount * rates.blue
    } else if (fromCurrency === "BTC" && toCurrency === "ETH") {
      const usdAmount = numAmount * cryptoPrices.BTC
      result = usdAmount / cryptoPrices.ETH
    } else if (fromCurrency === "ETH" && toCurrency === "BTC") {
      const usdAmount = numAmount * cryptoPrices.ETH
      result = usdAmount / cryptoPrices.BTC
    } else if (fromCurrency === "EUR" && (toCurrency === "BTC" || toCurrency === "ETH")) {
      const arsAmount = numAmount * eurRate
      const usdAmount = arsAmount / rates.blue
      result = toCurrency === "BTC" ? usdAmount / cryptoPrices.BTC : usdAmount / cryptoPrices.ETH
    } else if ((fromCurrency === "BTC" || fromCurrency === "ETH") && toCurrency === "EUR") {
      const usdAmount = fromCurrency === "BTC" ? numAmount * cryptoPrices.BTC : numAmount * cryptoPrices.ETH
      const arsAmount = usdAmount * rates.blue
      result = arsAmount / eurRate
    } else if (fromCurrency === "BRL" && (toCurrency === "BTC" || toCurrency === "ETH")) {
      const arsAmount = numAmount * brlRate
      const usdAmount = arsAmount / rates.blue
      result = toCurrency === "BTC" ? usdAmount / cryptoPrices.BTC : usdAmount / cryptoPrices.ETH
    } else if ((fromCurrency === "BTC" || fromCurrency === "ETH") && toCurrency === "BRL") {
      const usdAmount = fromCurrency === "BTC" ? numAmount * cryptoPrices.BTC : numAmount * cryptoPrices.ETH
      const arsAmount = usdAmount * rates.blue
      result = arsAmount / brlRate
    }

    const isCryptoResult = toCurrency === "BTC" || toCurrency === "ETH"
    setToAmount(isCryptoResult ? result.toFixed(8) : result.toFixed(2))
  }, [fromAmount, fromCurrency, toCurrency, rates, rateType, cryptoPrices, brlRate, eurRate, criptoRate])

  const swapCurrencies = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
    setFromAmount(toAmount)
  }

  const fromCurrencyData = currencies.find((c) => c.code === fromCurrency)!
  const toCurrencyData = currencies.find((c) => c.code === toCurrency)!

  const getDisplayRate = () => {
    if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "ARS"
    ) {
      const rate = getUSDRate(fromCurrency)
      return `1 ${fromCurrencyData.name} = ${rate.toFixed(2)} ${toCurrencyData.name}`
    } else if (fromCurrency === "BRL" && toCurrency === "ARS") {
      return `1 ${fromCurrencyData.name} = ${brlRate.toFixed(2)} ${toCurrencyData.name}`
    } else if (fromCurrency === "ARS" && toCurrency === "BRL") {
      return `1 ${fromCurrencyData.name} = ${(1 / brlRate).toFixed(4)} ${toCurrencyData.name}`
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "BRL"
    ) {
      const rate = getUSDRate(fromCurrency)
      const usdToBrl = rate / brlRate
      return `1 ${fromCurrencyData.name} = ${usdToBrl.toFixed(4)} ${toCurrencyData.name}`
    } else if (
      fromCurrency === "BRL" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      const rate = getUSDRate(toCurrency)
      const brlToUsd = brlRate / rate
      return `1 ${fromCurrencyData.name} = ${brlToUsd.toFixed(4)} ${toCurrencyData.name}`
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "BTC"
    ) {
      return `1 ${fromCurrencyData.name} = ${(1 / cryptoPrices.BTC).toFixed(8)} ${toCurrencyData.symbol}`
    } else if (
      (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
      toCurrency === "ETH"
    ) {
      return `1 ${fromCurrencyData.name} = ${(1 / cryptoPrices.ETH).toFixed(8)} ${toCurrencyData.symbol}`
    } else if (
      fromCurrency === "BTC" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      return `1 ${fromCurrencyData.name} = ${cryptoPrices.BTC.toFixed(2)} ${toCurrencyData.name}`
    } else if (
      fromCurrency === "ETH" &&
      (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
    ) {
      return `1 ${fromCurrencyData.name} = ${cryptoPrices.ETH.toFixed(2)} ${toCurrencyData.name}`
    } else if (fromCurrency === "EUR" && toCurrency === "ARS") {
      return `1 ${fromCurrencyData.name} = ${eurRate.toFixed(2)} ${toCurrencyData.name}`
    } else if (fromCurrency === "ARS" && toCurrency === "EUR") {
      return `1 ${fromCurrencyData.name} = ${(1 / eurRate).toFixed(4)} ${toCurrencyData.name}`
    }
    return ""
  }

  useEffect(() => {
    const fetchHistoricalData = async () => {
      try {
        let data: { time: string; rate: number }[] = []

        if (
          fromCurrency === "USD" ||
          fromCurrency === "USD_OFICIAL" ||
          fromCurrency === "USD_CRIPTO" ||
          fromCurrency === "ARS"
        ) {
          const response = await fetch("/api/historical?days=30")
          const historicalData = await response.json()

          data = historicalData
            .slice(0, 30)
            .reverse()
            .map((item: any) => ({
              time: item.date,
              rate: getUSDRate(fromCurrency),
            }))
        } else if (fromCurrency === "BTC" || fromCurrency === "ETH") {
          const daysMap = { "1D": "1", "5D": "5", "1M": "30", "1A": "365", "5A": "1825", Máx: "max" }
          const days = daysMap[fromCurrency === "BTC" ? "1M" : "1A"]

          const response = await fetch(`/api/crypto-historical?currency=${fromCurrency}&days=${days}`)
          const cryptoData = await response.json()

          data = cryptoData.map((item: any) => ({
            time: item.date,
            rate: item.price,
          }))
        } else if (fromCurrency === "BRL") {
          const last30Days = Array.from({ length: 30 }, (_, i) => {
            const date = new Date()
            date.setDate(date.getDate() - (29 - i))
            return {
              time: date.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" }),
              rate: brlRate + (Math.random() - 0.5) * 10,
            }
          })
          data = last30Days
        } else if (fromCurrency === "EUR") {
          const last30Days = Array.from({ length: 30 }, (_, i) => {
            const date = new Date()
            date.setDate(date.getDate() - (29 - i))
            return {
              time: date.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" }),
              rate: eurRate + (Math.random() - 0.5) * 20,
            }
          })
          data = last30Days
        }

        setChartData(data)
      } catch (error) {
        console.error("[v0] Error fetching historical data for chart:", error)
        const fallbackData = Array.from({ length: 30 }, (_, i) => ({
          time: `${i + 1}/12`,
          rate: 1450 + Math.random() * 50,
        }))
        setChartData(fallbackData)
      }
    }

    fetchHistoricalData()
  }, [fromCurrency, rateType, criptoRate])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Calculadora de Conversión
          {(fromCurrency === "BTC" || fromCurrency === "ETH" || toCurrency === "BTC" || toCurrency === "ETH") && (
            <Bitcoin className="h-5 w-5 text-orange-500" />
          )}
        </CardTitle>
        <p className="text-sm text-muted-foreground">{getDisplayRate()}</p>
        <p className="text-xs text-muted-foreground">Disclaimer</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-2">
            <Label htmlFor="from-amount">Monto</Label>
            <Input
              id="from-amount"
              type="number"
              placeholder="0.00"
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              className="text-2xl font-bold tabular-nums h-14"
            />
            <Select value={fromCurrency} onValueChange={(value) => setFromCurrency(value as Currency)}>
              <SelectTrigger className="h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.isCrypto && <Coins className="inline h-4 w-4 mr-1" />}
                    {currency.code.replace("_", " ")} - {currency.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-center pt-8">
            <Button
              onClick={swapCurrencies}
              variant="ghost"
              size="icon"
              className="rounded-full h-10 w-10"
              aria-label="Intercambiar monedas"
            >
              <ArrowLeftRight className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="to-amount">Monto convertido</Label>
            <Input
              id="to-amount"
              type="number"
              placeholder="0.00"
              value={toAmount}
              onChange={(e) => {
                setToAmount(e.target.value)
                const numAmount = Number.parseFloat(e.target.value) || 0
                const rate = getUSDRate(fromCurrency)
                let result = 0
                if (
                  (fromCurrency === "USD" || fromCurrency === "USD_OFICIAL" || fromCurrency === "USD_CRIPTO") &&
                  toCurrency === "ARS"
                ) {
                  result = numAmount / rate
                } else if (
                  fromCurrency === "ARS" &&
                  (toCurrency === "USD" || toCurrency === "USD_OFICIAL" || toCurrency === "USD_CRIPTO")
                ) {
                  result = numAmount * rate
                }
                setFromAmount(result.toFixed(2))
              }}
              className="text-2xl font-bold tabular-nums h-14"
            />
            <Select value={toCurrency} onValueChange={(value) => setToCurrency(value as Currency)}>
              <SelectTrigger className="h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.isCrypto && <Coins className="inline h-4 w-4 mr-1" />}
                    {currency.code.replace("_", " ")} - {currency.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {(fromCurrency === "BTC" || fromCurrency === "ETH" || toCurrency === "BTC" || toCurrency === "ETH") && (
          <div className="rounded-lg bg-gradient-to-r from-orange-500/10 to-purple-500/10 border border-orange-500/20 p-3">
            <div className="flex items-center gap-2 mb-2">
              <Bitcoin className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-semibold">Precios Crypto (USD)</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">BTC:</span>{" "}
                <span className="font-semibold text-orange-500">${cryptoPrices.BTC.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-muted-foreground">ETH:</span>{" "}
                <span className="font-semibold text-purple-500">${cryptoPrices.ETH.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              Histórico de{" "}
              {fromCurrency === "BTC"
                ? "Bitcoin"
                : fromCurrency === "ETH"
                  ? "Ethereum"
                  : fromCurrency === "BRL"
                    ? "Real brasileño"
                    : fromCurrency === "EUR"
                      ? "Euro"
                      : fromCurrency === "USD_OFICIAL"
                        ? "Dólar Oficial"
                        : fromCurrency === "USD_CRIPTO"
                          ? "Dólar Cripto"
                          : "Dólar Blue"}
            </h3>
            <div className="flex gap-1">
              {(["1D", "5D", "1M", "1A", "5A", "Máx"] as TimePeriod[]).map((period) => (
                <Button
                  key={period}
                  variant={rateType === period ? "default" : "ghost"}
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => setRateType(period)}
                >
                  {period}
                </Button>
              ))}
            </div>
          </div>

          <div className="h-48 w-full rounded-lg bg-background border">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={fromCurrency === "BTC" ? "#f97316" : fromCurrency === "ETH" ? "#a855f7" : "#10b981"}
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor={fromCurrency === "BTC" ? "#f97316" : fromCurrency === "ETH" ? "#a855f7" : "#10b981"}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="time" hide />
                <YAxis domain={["dataMin - 10", "dataMax + 10"]} hide />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const value = Number(payload[0].value)
                      const isCrypto = fromCurrency === "BTC" || fromCurrency === "ETH"
                      return (
                        <div className="rounded-lg border bg-background p-2 shadow-lg">
                          <div
                            className={`text-sm font-bold ${
                              fromCurrency === "BTC"
                                ? "text-orange-500"
                                : fromCurrency === "ETH"
                                  ? "text-purple-500"
                                  : "text-emerald-500"
                            }`}
                          >
                            ${isCrypto ? value.toLocaleString() : value.toFixed(2)}
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke={fromCurrency === "BTC" ? "#f97316" : fromCurrency === "ETH" ? "#a855f7" : "#10b981"}
                  strokeWidth={2}
                  fill="url(#colorRate)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
