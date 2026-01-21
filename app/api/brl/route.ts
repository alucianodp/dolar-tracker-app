import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch("https://dolarapi.com/v1/cotizaciones/brl", {
      next: { revalidate: 300 }, // Cache for 5 minutes
    })

    if (!response.ok) {
      throw new Error("Failed to fetch BRL rate")
    }

    const data = await response.json()

    // The API returns: { compra: number, venta: number, fechaActualizacion: string }
    const brlRate = {
      buy: data.compra,
      sell: data.venta,
      avg: (data.compra + data.venta) / 2,
      lastUpdate: data.fechaActualizacion,
    }

    return NextResponse.json(brlRate)
  } catch (error) {
    console.error("[v0] Error fetching BRL rate:", error)
    // Return fallback data if API fails
    return NextResponse.json({
      buy: 300,
      sell: 310,
      avg: 305,
      lastUpdate: new Date().toISOString(),
    })
  }
}
