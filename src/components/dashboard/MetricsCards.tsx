"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Transaction, 
  MonthlyConfig, 
} from "@/types/transaction"

interface MetricsCardsProps {
  transactions: Transaction[]
  monthlyConfig: MonthlyConfig
}

export function MetricsCards({ transactions, monthlyConfig }: MetricsCardsProps) {
  // Calculate total spent (only expenses)
  const totalSpent = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)

  // Find top category (IGNORAR "Ajustes" para que no suerte ahí)
  const categoryCount: Record<string, number> = {}
  transactions
    .filter(t => t.category !== 'Ajustes') // <-- FILTRAR AJUSTES
    .forEach(t => {
      categoryCount[t.category] = (categoryCount[t.category] || 0) + t.amount
    })
  
  const topCategory = Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])[0]
  
  const topCategoryName = topCategory ? topCategory[0] : "Sin datos"
  const topCategoryAmount = topCategory ? topCategory[1] : 0

  // Calculate "Disponible" used percentage
  const availableUsedPercent = monthlyConfig.available > 0
    ? Math.min((totalSpent / monthlyConfig.available) * 100, 100)
    : 0

  const availableRemaining = monthlyConfig.available - totalSpent

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Total Spent Card */}
      <Card className="bg-zinc-900/50 border-orange-500/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-zinc-400 text-sm">
            Total Gastado
          </CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            className="h-4 w-4 text-orange-400"
          >
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-400">
            ${totalSpent.toLocaleString("es-AR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Este mes
          </p>
        </CardContent>
      </Card>

      {/* Top Category Card */}
      <Card className="bg-zinc-900/50 border-violet-500/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-zinc-400 text-sm">
            Categoría Top
          </CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            className="h-4 w-4 text-violet-400"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-violet-400 truncate">
            {topCategoryName}
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            {topCategoryAmount.toLocaleString("es-AR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} total
          </p>
        </CardContent>
      </Card>

      {/* Disponible Usado Card */}
      <Card className="bg-zinc-900/50 border-violet-500/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-zinc-400 text-sm">
            Disponible Usado
          </CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            className="h-4 w-4 text-violet-400"
          >
            <path d="M18 20V10M12 20V4M6 20v-6" />
          </svg>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-orange-400 bg-clip-text text-transparent">
            {availableUsedPercent.toFixed(1)}%
          </div>
        <div className="mt-2 h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              availableUsedPercent >= 100
                ? "bg-gradient-to-r from-red-600 to-red-400" // Overdraft (Red)
                : availableUsedPercent >= 90
                ? "bg-gradient-to-r from-orange-500 to-red-500"
                : "bg-gradient-to-r from-violet-500 to-orange-400"
            }`}
            style={{ width: `${Math.min(availableUsedPercent, 100)}%` }} // Cap bar at 100% visually
          />
        </div>
        <p className={`text-xs mt-1 ${
          availableRemaining < 0 ? 'text-red-400' : 'text-zinc-500' // Red if negative
        }`}>
          {availableRemaining < 0 ? '-' : ''}$
          {Math.abs(availableRemaining).toLocaleString("es-AR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })} restantes {availableRemaining < 0 ? '(Overdraft)' : ''}
        </p>
        </CardContent>
      </Card>
    </div>
  )
}
