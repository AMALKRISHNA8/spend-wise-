export type NavSection = 'dashboard' | 'transactions' | 'budgets' | 'reports';

export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'Salary'
  | 'Freelance'
  | 'Housing'
  | 'Groceries'
  | 'Dining Out'
  | 'Transportation'
  | 'Utilities'
  | 'Entertainment'
  | 'Healthcare'
  | 'Subscriptions';

export type SummaryMetricId = 'balance' | 'income' | 'expenses' | 'savings';

export type TrendDirection = 'up' | 'down';

export interface SummaryMetric {
  id: SummaryMetricId;
  label: string;
  amount: number;
  changePercent: number;
  trend: TrendDirection;
  isPositiveTrendGood: boolean;
  subtitle: string;
}

export interface MonthlySpendingPoint {
  month: string;
  income: number;
  expenses: number;
  savings: number;
}

export interface Transaction {
  id: string;
  merchant: string;
  description: string;
  category: TransactionCategory;
  date: string;
  amount: number;
  type: TransactionType;
  account: string;
  status: 'completed' | 'pending';
}

export interface BudgetCategory {
  id: string;
  category: TransactionCategory;
  allocated: number;
  spent: number;
  colorClass: string;
  barColorClass: string;
}
