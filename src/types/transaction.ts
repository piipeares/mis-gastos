/**
 * Transaction type definition for Mis Gastos app
 * Represents a single income or expense entry
 */
export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  concept: string;
  category: string;
  date: string;
}

/**
 * Monthly configuration for budget setup
 * 'available' is the amount you decide to spend (does not affect balance directly)
 */
export interface MonthlyConfig {
  available: number; // Disponible para gastar (Presupuesto)
  month: string; // Format: 'YYYY-MM'
}

/**
 * Main application state interface
 * Contains all the data needed for the expense tracker
 */
export interface AppState {
  transactions: Transaction[];
  monthlyConfig: MonthlyConfig | null;
  balance: number;
}

/**
 * Available categories for transactions
 */
export const CATEGORIES = {
  income: ["Salario", "Freelance", "Inversiones", "Regalo", "Otros Ingresos"],
  expense: ["Comida", "Transporte", "Entretenimiento", "Servicios", "Salud", "Educación", "Compras", "Otros Gastos"],
} as const

export const ALL_CATEGORIES = [...CATEGORIES.income, ...CATEGORIES.expense]
