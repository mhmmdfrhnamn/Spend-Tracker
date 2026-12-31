import type { ExpenseCategory } from "@/lib/constants";

export type PeriodMode = "month" | "day";

export interface ExpenseItem {
  id: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CategorySummary {
  category: ExpenseCategory;
  total: number;
  count: number;
}

export interface MonthlySummary {
  totalAmount: number;
  totalCount: number;
  byCategory: CategorySummary[];
}

export interface ExpensesResponse {
  period: PeriodMode;
  month?: string;
  date?: string;
  category: ExpenseCategory | null;
  expenses: ExpenseItem[];
  summary: MonthlySummary;
}
