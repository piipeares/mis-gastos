"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Transaction, CATEGORIES } from "@/types/transaction"
import { PlusCircle, MinusCircle } from "lucide-react"

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, "id">) => void
}

export function TransactionForm({ onAddTransaction }: TransactionFormProps) {
  const [type, setType] = useState<"income" | "expense">("expense")
  const [amount, setAmount] = useState("")
  const [concept, setConcept] = useState("")
  const [category, setCategory] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!amount || !concept || !category || !date) return

    onAddTransaction({
      type,
      amount: parseFloat(amount),
      concept,
      category,
      date,
    })

    // Reset form
    setAmount("")
    setConcept("")
    setCategory("")
    setDate(new Date().toISOString().split("T")[0])
  }

  const isIncome = type === "income"

  return (
    <Card className="bg-zinc-900 border-violet-500/20">
      <CardHeader>
        <CardTitle className="text-xl text-zinc-100 flex items-center gap-2">
          {isIncome ? (
            <PlusCircle className="h-5 w-5 text-violet-400" />
          ) : (
            <MinusCircle className="h-5 w-5 text-orange-400" />
          )}
          {isIncome ? "Nuevo Ingreso" : "Nuevo Gasto"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Type Toggle */}
        <div className="flex gap-2 mb-4">
          <Button
            type="button"
            variant={isIncome ? "default" : "outline"}
            className={`flex-1 ${
              isIncome
                ? "bg-violet-600 hover:bg-violet-700 text-white"
                : "border-violet-500/20 text-zinc-400 hover:bg-violet-500/10"
            }`}
            onClick={() => {
              setType("income")
              setCategory("")
            }}
          >
            Ingreso
          </Button>
          <Button
            type="button"
            variant={!isIncome ? "default" : "outline"}
            className={`flex-1 ${
              !isIncome
                ? "bg-orange-600 hover:bg-orange-700 text-white"
                : "border-orange-500/20 text-zinc-400 hover:bg-orange-500/10"
            }`}
            onClick={() => {
              setType("expense")
              setCategory("")
            }}
          >
            Gasto
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Monto
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                $
              </span>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-8 bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
                required
              />
            </div>
          </div>

          {/* Concept */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Concepto
            </label>
            <Input
              type="text"
              placeholder="Ej: Supermercado, Salario..."
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Categoría
            </label>
            <Select value={category} onValueChange={(value) => setCategory(value as string)} required>
              <SelectTrigger className="bg-zinc-800 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-violet-500/20">
                {CATEGORIES[type].map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    className="text-zinc-100 focus:bg-violet-500/20 focus:text-violet-400"
                  >
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Fecha
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-zinc-100 [color-scheme:dark]"
              required
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className={`w-full ${
              isIncome
                ? "bg-violet-600 hover:bg-violet-700 text-white"
                : "bg-orange-600 hover:bg-orange-700 text-white"
            }`}
          >
            {isIncome ? "Agregar Ingreso" : "Agregar Gasto"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
