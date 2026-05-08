"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Transaction } from "@/types/transaction"
import { Trash2, TrendingUp, TrendingDown } from "lucide-react"

interface TransactionTableProps {
  transactions: Transaction[]
  onDeleteTransaction: (id: string) => void
}

type FilterType = "all" | "income" | "expense"

export function TransactionTable({
  transactions,
  onDeleteTransaction,
}: TransactionTableProps) {
  const [filter, setFilter] = useState<FilterType>("all")

  const filteredTransactions = transactions.filter((t) => {
    if (filter === "all") return t.category !== 'Ajustes'; // Ocultar ajustes en "Todos"
    if (filter === "income") return t.type === 'income' && t.category !== 'Ajustes';
    if (filter === "expense") return t.type === 'expense' && t.category !== 'Ajustes';
    return true;
  })

  const sortedTransactions = [...filteredTransactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    })
  }

  const formatAmount = (amount: number) => {
    return amount.toLocaleString("es-AR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  return (
    <div className="space-y-4">
      {/* Filter Buttons */}
      <div className="flex gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
          className={
            filter === "all"
              ? "bg-violet-600 hover:bg-violet-700 text-white"
              : "border-violet-500/20 text-zinc-400 hover:bg-violet-500/10"
          }
        >
          Todos
        </Button>
        <Button
          variant={filter === "income" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("income")}
          className={
            filter === "income"
              ? "bg-violet-600 hover:bg-violet-700 text-white"
              : "border-violet-500/20 text-zinc-400 hover:bg-violet-500/10"
          }
        >
          <TrendingUp className="h-4 w-4 mr-1" />
          Ingresos
        </Button>
        <Button
          variant={filter === "expense" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("expense")}
          className={
            filter === "expense"
              ? "bg-orange-600 hover:bg-orange-700 text-white"
              : "border-orange-500/20 text-zinc-400 hover:bg-orange-500/10"
          }
        >
          <TrendingDown className="h-4 w-4 mr-1" />
          Gastos
        </Button>
      </div>

      {/* Table - overflow-x-auto en mobile para que se vea el icono de borrar */}
      <div className="rounded-lg border border-violet-500/20 bg-zinc-900 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-violet-500/20 hover:bg-transparent">
              <TableHead className="text-zinc-400 font-medium">Fecha</TableHead>
              <TableHead className="text-zinc-400 font-medium">Concepto</TableHead>
              <TableHead className="text-zinc-400 font-medium">Categoría</TableHead>
              <TableHead className="text-right text-zinc-400 font-medium">
                Monto
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTransactions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-zinc-500 py-8"
                >
                  No hay transacciones para mostrar
                </TableCell>
              </TableRow>
            ) : (
              sortedTransactions.map((transaction) => (
                <TableRow
                  key={transaction.id}
                  className="border-violet-500/10 hover:bg-zinc-800/50"
                >
                  <TableCell className="text-zinc-300 font-mono">
                    {formatDate(transaction.date)}
                  </TableCell>
                  <TableCell className="text-zinc-100 max-w-[200px] truncate">
                    {transaction.concept}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300">
                      {transaction.category}
                    </span>
                  </TableCell>
                  <TableCell
                    className={`text-right font-semibold tabular-nums ${
                      transaction.type === "income"
                        ? "text-violet-400" // Violeta para ingresos
                        : "text-orange-400" // Naranja para gastos
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}$
                    {formatAmount(transaction.amount)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteTransaction(transaction.id)}
                      className="h-8 w-8 text-red-500/70 hover:text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Summary */}
      {sortedTransactions.length > 0 && (
        <p className="text-xs text-zinc-500 text-right">
          Mostrando {sortedTransactions.length} de {transactions.length}{" "}
          transacciones
        </p>
      )}
    </div>
  )
}
