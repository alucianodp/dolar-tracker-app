import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch("https://api.kraken.com/0/public/Ticker?pair=XBTUSD,ETHUSD", {
      next: { revalidate: 300 }, // Cache for 5 minutes
    })

    if (!response.ok) {
      console.error("[v0] Kraken API error:", response.status, await response.text())
      throw new Error("Failed to fetch crypto prices")
    }

    const data = await response.json()

    if (data.error && data.error.length > 0) {
      console.error("[v0] Kraken API returned error:", data.error)
      throw new Error("Kraken API error")
    }

    // Kraken returns last trade price in 'c' field (array where first element is price)
    const btcPrice = data.result?.XXBTZUSD?.c?.[0] || data.result?.XBTUSD?.c?.[0]
    const ethPrice = data.result?.XETHZUSD?.c?.[0] || data.result?.ETHUSD?.c?.[0]

    const formatted = {
      BTC: btcPrice ? Number.parseFloat(btcPrice) : 95000,
      ETH: ethPrice ? Number.parseFloat(ethPrice) : 3500,
      lastUpdate: new Date().toISOString(),
    }

    console.log("[v0] Crypto prices fetched successfully from Kraken:", formatted)
    return NextResponse.json(formatted)
  } catch (error) {
    console.error("[v0] Error fetching crypto prices:", error)
    // Return fallback prices without throwing
    return NextResponse.json({
      BTC: 95000,
      ETH: 3500,
      lastUpdate: new Date().toISOString(),
      error: "Using fallback prices",
    })
  }
}
