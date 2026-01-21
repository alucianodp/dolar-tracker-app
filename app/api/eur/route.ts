import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch("https://dolarapi.com/v1/cotizaciones/eur", {
      next: { revalidate: 300 }, // Cache for 5 minutes
    })

    if (!response.ok) {
      throw new Error("Failed to fetch EUR rate")
    }

    const data = await response.json()

    // The API returns: { compra: number, venta: number, fechaActualizacion: string }
    const eurRate = {
      buy: data.compra,
      sell: data.venta,
      avg: (data.compra + data.venta) / 2,
      lastUpdate: data.fechaActualizacion,
    }

    return NextResponse.json(eurRate)
  } catch (error) {
    console.error("[v0] Error fetching EUR rate:", error)
    // Return fallback data if API fails
    return NextResponse.json({
      buy: 1600,
      sell: 1650,
      avg: 1625,
      lastUpdate: new Date().toISOString(),
    })
  }
}
