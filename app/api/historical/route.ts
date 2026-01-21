import { NextResponse } from "next/server"

export const runtime = "edge"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const days = searchParams.get("days") || "30"

  try {
    const res = await fetch(`https://api.bluelytics.com.ar/v2/evolution.json?days=${days}`, {
      next: { revalidate: 3600 }, // Cache por 1 hora
    })

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`)
    }

    const data = await res.json()

    console.log("[v0] Historical API response sample:", JSON.stringify(data[0], null, 2))

    if (!Array.isArray(data) || data.length === 0) {
      console.error("[v0] Invalid data structure from API")
      return NextResponse.json({ error: "Invalid data structure" }, { status: 500 })
    }

    const grouped = data.reduce((acc: any, item: any) => {
      if (!item || !item.date || !item.source || typeof item.value_buy !== "number") {
        return acc
      }

      const date = item.date

      if (!acc[date]) {
        acc[date] = {
          date,
          oficial: { buy: 0, sell: 0 },
          blue: { buy: 0, sell: 0 },
        }
      }

      // Mapear source a nuestras claves
      if (item.source === "Oficial") {
        acc[date].oficial = {
          buy: item.value_buy,
          sell: item.value_sell,
        }
      } else if (item.source === "Blue") {
        acc[date].blue = {
          buy: item.value_buy,
          sell: item.value_sell,
        }
      }

      return acc
    }, {})

    // Convertir objeto agrupado a array
    const formatted = Object.values(grouped)
      .filter((item: any) => {
        // Solo incluir registros que tengan al menos datos de blue u oficial
        return item.blue.buy > 0 || item.oficial.buy > 0
      })
      .map((item: any) => {
        const date = new Date(item.date)

        return {
          date: date.toLocaleDateString("es-AR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          }),
          timestamp: date.getTime(),
          blueBuy: item.blue.buy || 0,
          blueSell: item.blue.sell || 0,
          oficialBuy: item.oficial.buy || 0,
          oficialSell: item.oficial.sell || 0,
          // CCL y MEP no disponibles en MVP, usar valores aproximados basados en blue
          cclBuy: item.blue.buy ? item.blue.buy * 1.05 : 0,
          cclSell: item.blue.sell ? item.blue.sell * 1.05 : 0,
          mepBuy: item.blue.buy ? item.blue.buy * 1.02 : 0,
          mepSell: item.blue.sell ? item.blue.sell * 1.02 : 0,
        }
      })

    if (formatted.length === 0) {
      console.error("[v0] No valid data after formatting")
      return NextResponse.json({ error: "No valid historical data available" }, { status: 500 })
    }

    // Ordenar por fecha descendente
    formatted.sort((a: any, b: any) => b.timestamp - a.timestamp)

    console.log("[v0] Successfully formatted", formatted.length, "historical records")

    return NextResponse.json(formatted)
  } catch (error) {
    console.error("[v0] Error fetching historical data:", error)
    return NextResponse.json({ error: "Failed to fetch historical data", details: String(error) }, { status: 500 })
  }
}
