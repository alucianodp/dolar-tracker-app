"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowUpDown } from "lucide-react"

export type HistoricData = {
  date: string
  blueBuy: number
  blueSell: number
  oficialBuy: number
  oficialSell: number
  cclBuy: number
  cclSell: number
  mepBuy: number
  mepSell: number
}

const columns: ColumnDef<HistoricData>[] = [
  {
    accessorKey: "date",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2"
        >
          Fecha
          <ArrowUpDown className="ml-2 h-3 w-3" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue("date")}</div>,
  },
  {
    accessorKey: "blueBuy",
    header: () => <div className="text-right">Blue Compra</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("blueBuy"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
  {
    accessorKey: "blueSell",
    header: () => <div className="text-right">Blue Venta</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("blueSell"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
  {
    accessorKey: "oficialBuy",
    header: () => <div className="text-right">Oficial Compra</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("oficialBuy"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
  {
    accessorKey: "oficialSell",
    header: () => <div className="text-right">Oficial Venta</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("oficialSell"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
  {
    accessorKey: "cclBuy",
    header: () => <div className="text-right">CCL Compra</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("cclBuy"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
  {
    accessorKey: "cclSell",
    header: () => <div className="text-right">CCL Venta</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("cclSell"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
  {
    accessorKey: "mepBuy",
    header: () => <div className="text-right">MEP Compra</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("mepBuy"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
  {
    accessorKey: "mepSell",
    header: () => <div className="text-right">MEP Venta</div>,
    cell: ({ row }) => {
      const amount = Number.parseFloat(row.getValue("mepSell"))
      return <div className="text-right font-mono">${amount.toFixed(2)}</div>
    },
  },
]

interface HistoricTableProps {
  data: HistoricData[]
}

export function HistoricTable({ data }: HistoricTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  })

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-background/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-primary/5">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={
                    index % 2 === 0
                      ? "hover:bg-emerald-500/5 dark:hover:bg-emerald-500/5"
                      : "bg-purple-500/3 dark:bg-purple-500/3 hover:bg-purple-500/5 dark:hover:bg-purple-500/5"
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No hay datos disponibles.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Mostrando {table.getState().pagination.pageIndex * 10 + 1} a{" "}
          {Math.min((table.getState().pagination.pageIndex + 1) * 10, data.length)} de {data.length} registros
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="border-primary/20 hover:bg-primary/10"
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="border-primary/20 hover:bg-primary/10"
          >
            Siguiente
          </Button>
        </div>
      </div>
    </div>
  )
}
