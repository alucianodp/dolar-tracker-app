import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const currency = searchParams.get("currency") || "bitcoin"
  const days = searchParams.get("days") || "30"

  try {
    // Mapear el código de moneda a CoinGecko ID
    const coinGeckoId = currency === "BTC" ? "bitcoin" : "ethereum"

    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${coinGeckoId}/market_chart?vs_currency=usd&days=${days}`,
      {
        next: { revalidate: 3600 }, // Cache por 1 hora
      },
    )

    if (!response.ok) {
      throw new Error("Failed to fetch crypto historical data")
    }

    const data = await response.json()

    // Formatear los datos para el gráfico
    const formatted = data.prices.map((item: [number, number]) => ({
      timestamp: item[0],
      date: new Date(item[0]).toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "2-digit",
      }),
      price: item[1],
    }))

    return NextResponse.json(formatted)
  } catch (error) {
    console.error("[v0] Error fetching crypto historical data:", error)
    return NextResponse.json({ error: "Failed to fetch crypto historical data" }, { status: 500 })
  }
}
