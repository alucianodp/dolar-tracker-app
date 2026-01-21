import { NextResponse } from "next/server"

export const runtime = "edge"

// Tipos para la API de DolarAPI
interface DolarAPIResponse {
  casa: string
  nombre: string
  compra: number
  venta: number
  fechaActualizacion: string
}

// Mapeo de nombres de casas de DolarAPI a nuestros nombres
const CASA_MAPPING: Record<string, string> = {
  oficial: "oficial",
  blue: "blue",
  contadoconliqui: "ccl",
  bolsa: "mep",
  cripto: "cripto", // Agregado soporte para dólar cripto
}

export async function GET() {
  try {
    const res = await fetch("https://dolarapi.com/v1/dolares", {
      next: { revalidate: 300 }, // Cache por 5 minutos
    })

    if (!res.ok) {
      throw new Error("Error fetching dollar rates")
    }

    const data: DolarAPIResponse[] = await res.json()

    // Filtrar y formatear las cotizaciones que necesitamos
    const formatted = data.reduce((acc: any, item: DolarAPIResponse) => {
      const mappedName = CASA_MAPPING[item.casa]

      if (mappedName) {
        acc[mappedName] = {
          buy: item.compra,
          sell: item.venta,
          avg: (item.compra + item.venta) / 2,
          update: item.fechaActualizacion,
        }
      }

      return acc
    }, {})

    return NextResponse.json(formatted)
  } catch (error) {
    console.error("[v0] Error fetching rates:", error)
    return NextResponse.json({ error: "Failed to fetch rates" }, { status: 500 })
  }
}
