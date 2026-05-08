/**
 * Zustand store for Mis Gastos app
 * Manages transactions, monthly config, and computed balance
 * Uses persist middleware to save state to localStorage
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Transaction, MonthlyConfig } from '@/types/transaction';

/**
 * Store state interface
 * Includes transactions, monthly config, and computed balance
 */
interface AppStore {
  // State
  transactions: Transaction[];
  monthlyConfig: MonthlyConfig | null;
  balance: number;

  // Actions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  setMonthlyConfig: (config: MonthlyConfig | null) => void;
  removeTransaction: (id: string) => void;
  resetStore: () => void; // Para borrar todo y empezar de nuevo

  // Computed helpers (not persisted, calculated on demand)
  getBalance: () => number;
}

/**
 * Helper function to calculate balance
 * Formula: incomes - expenses (MonthlyConfig.available NO afecta el balance)
 */
const calculateBalance = (
  transactions: Transaction[]
): number => {
  // El balance es simplemente: Ingresos - Gastos
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return income - expenses;
};

/**
 * Main application store with persistence
 * Persists transactions and monthlyConfig to localStorage
 * Balance is computed dynamically and not persisted
 */
export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
      transactions: [],
      monthlyConfig: null,
      balance: 0,

       // Actions
       addTransaction: (transaction: Omit<Transaction, 'id'>) => {
          set((state) => {
            const newTransaction = { ...transaction, id: crypto.randomUUID() };
            const newTransactions = [...state.transactions, newTransaction];
            return {
              transactions: newTransactions,
              balance: calculateBalance(newTransactions), // Solo pasamos transactions
            };
          });
        },

      setMonthlyConfig: (config: MonthlyConfig | null) => {
        set((state) => ({
          monthlyConfig: config,
          balance: calculateBalance(state.transactions), // No pasamos config porque no afecta balance
        }));
      },

      removeTransaction: (id: string) => {
        set((state) => {
          const newTransactions = state.transactions.filter((t) => t.id !== id);
          return {
            transactions: newTransactions,
            balance: calculateBalance(newTransactions), // No pasamos config
          };
        });
      },

      // Computed helper - returns current balance
      getBalance: () => {
        const state = get();
        return calculateBalance(state.transactions);
      },

      // Reset store to initial state
      resetStore: () => {
        set({
          transactions: [],
          monthlyConfig: null,
          balance: 0,
        });
      },
    }),
    {
      name: 'misgastos-storage', // Unique key for localStorage
      storage: createJSONStorage(() => localStorage), // Use localStorage (default)
      // Only persist transactions and monthlyConfig, not the computed balance
      partialize: (state) => ({
        transactions: state.transactions,
        monthlyConfig: state.monthlyConfig,
      }),
      // Rehydrate: recalculate balance after loading from storage
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.balance = calculateBalance(state.transactions);
        }
      },
    }
  )
);
