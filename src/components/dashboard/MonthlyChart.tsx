"use client"

import { useState, useMemo } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Transaction } from "@/types/transaction"

// Short month names in Spanish (for X-axis)
const SHORT_MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]

// Full month names in Spanish (for month selector)
const FULL_MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
]

interface MonthlyChartProps {
  transactions: Transaction[]
}

interface MonthData {
  key: string // YYYY-MM
  shortName: string // "Ene"
  fullName: string // "Enero 2026"
  income: number
  expenses: number
  transactions: Transaction[]
}

export function MonthlyChart({ transactions }: MonthlyChartProps) {
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)

  const months = useMemo(() => {
    const grouped: Record<string, MonthData> = {}

    // FILTRAR "Ajustes" (No lo queremos en el gráfico)
    transactions
      .filter(t => t.category !== 'Ajustes')
      .forEach((t) => {
        const date = new Date(t.date)
        const year = date.getFullYear()
        const monthIdx = date.getMonth()
        const key = `${year}-${String(monthIdx + 1).padStart(2, "0")}`

        if (!grouped[key]) {
          grouped[key] = {
            key,
            shortName: SHORT_MONTHS[monthIdx],
            fullName: `${FULL_MONTHS[monthIdx]} ${year}`,
            income: 0,
            expenses: 0,
            transactions: [],
          }
        }

        if (t.type === "income") grouped[key].income += t.amount
        else grouped[key].expenses += t.amount

        grouped[key].transactions.push(t)
      })

    return Object.values(grouped).sort((a, b) => a.key.localeCompare(b.key))
  }, [transactions])

  const selectedData = months.find((m) => m.key === selectedMonth) ?? null

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "2-digit" })

  const formatAmount = (amount: number) =>
    amount.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <Card className="bg-zinc-900/50 border-violet-500/20">
      <CardHeader>
        <CardTitle className="text-zinc-300 text-lg">Resumen Mensual</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Chart - Altura fija 200px, SIN ResponsiveContainer ni hover */}
        {/* overflow-x-auto para que scrollee en mobile sin romper la página */}
        <div className="w-full overflow-x-auto" style={{ height: 200 }}>
            <BarChart 
              data={months} 
              width={Math.min(800, Math.max(300, months.length * 80))} // responsive: escalable, max 800px
              height={200} 
              barGap={4} 
              margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis
                dataKey="shortName"
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={{ stroke: "#27272a" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#a1a1aa", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `$${v.toLocaleString("es-AR", { maximumFractionDigits: 0 })}`}
              />
              {/* Violeta para Ingresos, Naranja para Gastos. SIN Tooltip ni Cursor */}
              <Bar dataKey="income" name="Ingresos" fill="#a78bfa" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Gastos" fill="#fb923c" radius={[4, 4, 0, 0]} />
            </BarChart>
        </div>

        {/* Empty state */}
        {months.length === 0 && (
          <p className="text-zinc-500 text-center py-8">No hay datos para mostrar</p>
        )}

        {/* Month Selector */}
        {months.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {months.map((month) => (
              <button
                key={month.key}
                onClick={() => setSelectedMonth((prev) => (prev === month.key ? null : month.key))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  selectedMonth === month.key
                    ? "bg-violet-500 text-white"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                }`}
              >
                {month.fullName}
              </button>
            ))}
          </div>
        )}

        {/* Transaction List */}
        {selectedData && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-zinc-300 font-medium">Transacciones de {selectedData.fullName}</h3>
              <button
                onClick={() => setSelectedMonth(null)}
                className="text-zinc-400 hover:text-zinc-200 text-sm underline underline-offset-2"
              >
                Cerrar
              </button>
            </div>

            <div className="rounded-lg border border-violet-500/20 bg-zinc-900 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-violet-500/20 hover:bg-transparent">
                    <TableHead className="text-zinc-400">Fecha</TableHead>
                    <TableHead className="text-zinc-400">Concepto</TableHead>
                    <TableHead className="text-zinc-400">Categoría</TableHead>
                    <TableHead className="text-right text-zinc-400">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...selectedData.transactions]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((t) => (
                      <TableRow key={t.id} className="border-violet-500/10 hover:bg-zinc-800/50">
                        <TableCell className="text-zinc-300 font-mono text-sm">{formatDate(t.date)}</TableCell>
                        <TableCell className="text-zinc-100">{t.concept}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300">
                            {t.category}
                          </span>
                        </TableCell>
                        <TableCell className={`text-right font-semibold text-sm tabular-nums ${
                          t.type === "income" ? "text-violet-400" : "text-orange-400"
                        }`}>
                          {t.type === "income" ? "+" : "-"}$
                          {formatAmount(t.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>

            <p className="text-zinc-400 text-sm">{selectedData.transactions.length} transacciones</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
