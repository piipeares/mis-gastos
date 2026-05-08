"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface BalanceCardProps {
  balance: number
}

export function BalanceCard({ balance }: BalanceCardProps) {
  const isPositive = balance >= 0
  
  // Formatear balance: mostrar decimales solo si los tiene (no ,00)
  const formatBalance = (num: number) => {
    // Si es entero (o tiene .00), mostrar sin decimales
    if (Number.isInteger(num) || Math.abs(num - Math.round(num)) < 0.01) {
      return Math.round(num).toLocaleString("es-AR", { 
        maximumFractionDigits: 0 
      });
    }
    // Si tiene decimales, mostrarlos
    return num.toLocaleString("es-AR", { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  };

  return (
    <Card className="bg-zinc-900 border-violet-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-center text-zinc-400 text-sm font-medium uppercase tracking-wide">
          Balance Actual
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center pt-0">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl text-zinc-400">$</span>
          <span
            className={`text-5xl font-bold tabular-nums ${
              isPositive ? "text-violet-400" : "text-orange-400"
            }`}
          >
            {formatBalance(Math.abs(balance))}
          </span>
        </div>
        <p className="mt-2 text-sm text-zinc-500">
          {isPositive ? "Saldo positivo" : "Saldo negativo"}
        </p>
      </CardContent>
    </Card>
  )
}
