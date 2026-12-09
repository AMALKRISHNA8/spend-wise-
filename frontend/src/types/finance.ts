export type NavSection = 'dashboard' | 'transactions' | 'budgets' | 'reports';

export type TransactionType = 'income' | 'expense';

export type BudgetAlertStatus = 'ok' | 'warning' | 'exceeded';

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
  color: string;
}

export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: TransactionType;
  category_id: number;
  category_name: string;
  category_color: string;
  date: string;
  payment_method: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionPayload {
  title: string;
  amount: number;
  type: TransactionType;
  category_id: number;
  date: string;
  payment_method: string;
  description: string | null;
}

export interface TransactionListResponse {
  items: Transaction[];
  total: number;
  total_income: number;
  total_expenses: number;
}

export interface TransactionFilters {
  search?: string;
  type?: '' | TransactionType;
  category_id?: number | '';
  start_date?: string;
  end_date?: string;
  sort_by?: 'date' | 'amount' | 'title' | 'category';
  sort_order?: 'asc' | 'desc';
}

export interface Budget {
  id: number;
  category_id: number;
  category_name: string;
  category_color: string;
  month: string;
  amount_limit: number;
  spent: number;
  remaining: number;
  percentage_consumed: number;
  status: BudgetAlertStatus;
}

export interface BudgetPayload {
  category_id: number;
  month: string;
  amount_limit: number;
}

export interface CategoryBreakdownItem {
  category_id: number;
  category_name: string;
  color: string;
  amount: number;
  percentage: number;
}

export interface MonthlyTrendPoint {
  month: string;
  label: string;
  income: number;
  expenses: number;
  savings: number;
}

export interface DashboardSummary {
  selected_month: string;
  total_balance: number;
  total_income: number;
  total_expenses: number;
  monthly_income: number;
  monthly_spending: number;
  monthly_savings: number;
  savings_rate: number;
  income_change_percent: number | null;
  spending_change_percent: number | null;
  recent_transactions: Transaction[];
  expense_breakdown: CategoryBreakdownItem[];
  monthly_trend: MonthlyTrendPoint[];
  budget_overview: Budget[];
}

export interface ReportsData {
  start_date: string;
  end_date: string;
  total_income: number;
  total_expenses: number;
  net_savings: number;
  savings_rate: number;
  transaction_count: number;
  monthly_comparison: MonthlyTrendPoint[];
  category_breakdown: CategoryBreakdownItem[];
  income_breakdown: CategoryBreakdownItem[];
  top_expenses: Transaction[];
}

export type SummaryMetricId =
  | 'balance'
  | 'total_income'
  | 'total_expenses'
  | 'monthly_income'
  | 'monthly_spending'
  | 'savings';

export interface SummaryMetric {
  id: SummaryMetricId;
  label: string;
  amount: number;
  changePercent?: number | null;
  isPositiveTrendGood?: boolean;
  subtitle: string;
}
