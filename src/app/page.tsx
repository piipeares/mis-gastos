'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { BalanceCard } from '@/components/dashboard/BalanceCard';
import { MetricsCards } from '@/components/dashboard/MetricsCards';
import { MonthlyChart } from '@/components/dashboard/MonthlyChart';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { TransactionTable } from '@/components/transactions/TransactionTable';
import { OCRUploader } from '@/components/ocr/OCRUploader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NumberInput } from '@/components/ui/number-input';
import { PlusCircle, Camera, Wallet, PiggyBank } from 'lucide-react';

export default function Home() {
  const { 
    monthlyConfig, 
    setMonthlyConfig, 
    addTransaction, 
    balance, 
    transactions,
    removeTransaction,
    resetStore
  } = useAppStore();

  const [showForm, setShowForm] = useState(false);
  const [showOCR, setShowOCR] = useState(false);
  
  // Estados para edición inline
  const [isEditingAvailable, setIsEditingAvailable] = useState(false); // Para "Disponible"
  const [isEditingBalance, setIsEditingBalance] = useState(false);  // Para "Balance"
  const [availableInput, setAvailableInput] = useState(monthlyConfig?.available || 0);
  const [balanceAdjustment, setBalanceAdjustment] = useState(0);

  // Sincronizar input si cambia el config externo
  useEffect(() => {
    if (monthlyConfig) setAvailableInput(monthlyConfig.available);
  }, [monthlyConfig]);

  // Lógica para "Disponible para Gastar" (No afecta el balance)
  // REGLA: El disponible NO PUEDE SER MAYOR al Balance actual.
  const handleSetAvailable = () => {
    if (availableInput >= 0 && availableInput <= balance) {
      setMonthlyConfig({
        available: availableInput,
        month: new Date().toISOString().slice(0, 7)
      });
      setIsEditingAvailable(false);
    } else if (availableInput > balance) {
      alert(`Error: El disponible (${availableInput.toLocaleString('es-AR')}) NO PUEDE SER MAYOR al balance actual (${balance.toLocaleString('es-AR')}).`);
    } else {
      setIsEditingAvailable(false);
    }
  };

  // Lógica para Ajustar Balance (Mantiene tu pedido anterior)
  const handleAdjustBalance = () => {
    const targetBalance = balanceAdjustment;
    const difference = targetBalance - balance;

    if (difference === 0) {
      setIsEditingBalance(false);
      setBalanceAdjustment(0);
      return;
    }

    addTransaction({
      type: difference > 0 ? 'income' : 'expense',
      amount: Math.abs(difference),
      concept: `Ajuste de balance a ${targetBalance.toLocaleString('es-AR')}`,
      category: 'Ajustes',
      date: new Date().toISOString().split('T')[0]
    });

    setBalanceAdjustment(0);
    setIsEditingBalance(false);
  };

  const cancelAvailableEdit = () => {
    setAvailableInput(monthlyConfig?.available || 0);
    setIsEditingAvailable(false);
  };

  const cancelBalanceEdit = () => {
    setBalanceAdjustment(0);
    setIsEditingBalance(false);
  };

  const handleExpenseDetected = (amount: number, rawText: string) => {
    addTransaction({
      type: 'expense',
      amount,
      concept: `Ticket: ${rawText.slice(0, 50)}...`,
      category: 'Compras',
      date: new Date().toISOString().split('T')[0]
    });
    setShowOCR(false);
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
         
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-violet-400 to-orange-400 bg-clip-text text-transparent">
              Mis Gastos
            </h1>
            <p className="text-zinc-400 mt-1">Control de gastos inteligente</p>
          </div>
           
          {/* Disponible y Balance Editables - flex-col en mobile para que no se desalineen */}
          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
            {/* Disponible para Gastar (Violeta) */}
            <Card className="border-violet-500/30 bg-zinc-900 flex-1 md:flex-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-violet-400 text-xs md:text-sm flex items-center gap-2">
                  <PiggyBank className="h-4 w-4" />
                  Disponible para Gastar
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditingAvailable ? (
                  <div className="flex gap-2 items-center">
                      <NumberInput
                        value={availableInput}
                        onValueChange={setAvailableInput}
                        placeholder="0"
                        className="w-full min-w-0"
                        autoFocus
                      />
                    <Button size="sm" onClick={handleSetAvailable} className="bg-violet-600 hover:bg-violet-700">
                      OK
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelAvailableEdit} className="text-zinc-400 hover:text-white">
                      X
                    </Button>
                  </div>
                ) : (
                  <div 
                    className="cursor-pointer hover:text-violet-300 transition-colors"
                    onClick={() => setIsEditingAvailable(true)}
                  >
                    <p className="text-xl font-bold text-violet-400">
                      {monthlyConfig ? `$${monthlyConfig.available.toLocaleString('es-AR')}` : 'No seteado'}
                    </p>
                    <p className="text-xs text-zinc-500">Click para editar</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Balance Actual Editable (Naranja) */}
            <Card className="border-orange-500/30 bg-zinc-900 flex-1 md:flex-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-orange-400 text-xs md:text-sm flex items-center gap-2">
                  <Wallet className="h-4 w-4" />
                  Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditingBalance ? (
                  <div className="flex gap-2 items-center">
                      <NumberInput
                        value={balanceAdjustment}
                        onValueChange={setBalanceAdjustment}
                        placeholder="Nuevo Balance"
                        className="w-full min-w-0"
                        autoFocus
                      />
                    <Button size="sm" onClick={handleAdjustBalance} className="bg-orange-600 hover:bg-orange-700">
                      OK
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelBalanceEdit} className="text-zinc-400 hover:text-white">
                      X
                    </Button>
                  </div>
                ) : (
                  <div 
                    className="cursor-pointer hover:text-orange-300 transition-colors"
                    onClick={() => {
                      setIsEditingBalance(true);
                      setBalanceAdjustment(balance);
                    }}
                  >
                    <p className={`text-xl font-bold ${balance >= 0 ? 'text-orange-400' : 'text-red-400'}`}>
                      ${balance.toLocaleString('es-AR')}
                    </p>
                    <p className="text-xs text-zinc-500">Click para ajustar</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </header>

        {/* Balance Principal */}
        <BalanceCard balance={balance} />

        {/* Métricas */}
        {monthlyConfig && <MetricsCards transactions={transactions} monthlyConfig={monthlyConfig} />}

        {/* Gráfico Mensual */}
        <section>
          <h2 className="text-2xl font-bold text-violet-400 mb-4">Histórico Mensual</h2>
          <MonthlyChart transactions={transactions} />
        </section>

        {/* Acciones Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            onClick={() => {
              setShowForm(!showForm);
              setShowOCR(false);
            }}
            className="h-24 text-lg bg-zinc-800 border-2 border-violet-500/30 hover:bg-zinc-700 hover:border-violet-500/50 flex flex-col gap-2"
            variant="outline"
          >
            <PlusCircle className="w-6 h-6 text-violet-400" />
            <span className={showForm ? 'text-orange-400' : 'text-violet-400'}>
              {showForm ? 'Ocultar Formulario' : 'Nuevo Ingreso / Gasto'}
            </span>
          </Button>

          <Button
            onClick={() => {
              setShowOCR(!showOCR);
              setShowForm(false);
            }}
            className="h-24 text-lg bg-zinc-800 border-2 border-orange-500/30 hover:bg-zinc-700 hover:border-orange-500/50 flex flex-col gap-2"
            variant="outline"
          >
            <Camera className="w-6 h-6 text-orange-400" />
            <span className={showOCR ? 'text-violet-400' : 'text-orange-400'}>
              {showOCR ? 'Ocultar OCR' : 'Cargar Ticket (IA)'}
            </span>
          </Button>
        </div>

        {/* Formulario de Transacción */}
        {showForm && (
          <Card className="border-violet-500/30 bg-zinc-900">
            <CardHeader>
              <CardTitle className="text-violet-400">Nueva Transacción</CardTitle>
            </CardHeader>
            <CardContent>
              <TransactionForm
                onAddTransaction={(transaction) => {
                  addTransaction(transaction);
                  setShowForm(false);
                }}
              />
            </CardContent>
          </Card>
        )}

        {/* Componente OCR */}
        {showOCR && (
          <OCRUploader onExpenseDetected={handleExpenseDetected} />
        )}

        {/* Tabla de Movimientos */}
        <section>
          <h2 className="text-2xl font-bold text-violet-400 mb-4">Historial de Movimientos</h2>
          <TransactionTable 
            transactions={transactions} 
            onDeleteTransaction={(id) => removeTransaction(id)} 
          />
        </section>

        {/* Footer */}
        <footer className="text-center text-zinc-600 text-sm py-8 space-y-4">
          <p>Mis Gastos © 2026 - Powered by Next.js + Tesseract.js</p>
          {/* Reset Button */}
          <button
            onClick={() => {
              if (window.confirm('¿Estás seguro de que querés borrar TODO? Esto eliminará tus transacciones y disponible.')) {
                resetStore();
              }
            }}
            className="text-orange-500/70 hover:text-orange-400 text-xs underline underline-offset-2 transition-colors"
          >
            Resetear toda la aplicación
          </button>
        </footer>
      </div>
    </main>
  );
}
