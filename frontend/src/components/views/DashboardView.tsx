import { AlertCircle, RefreshCw } from 'lucide-react';
import type {
  DashboardSummary,
  NavSection,
  SummaryMetric,
  Transaction,
} from '../../types/finance';
import { formatMonthLabel } from '../../utils/formatters';
import { BudgetOverviewCard } from '../dashboard/BudgetOverviewCard';
import { ExpenseBreakdownCard } from '../dashboard/ExpenseBreakdownCard';
import { MonthlySpendingChart } from '../dashboard/MonthlySpendingChart';
import { RecentTransactions } from '../dashboard/RecentTransactions';
import { SummaryCardsGrid } from '../dashboard/SummaryCardsGrid';

interface DashboardViewProps {
  summary: DashboardSummary | null;
  isLoading: boolean;
  error: string | null;
  selectedMonth: string;
  onRetry: () => void;
  onNavigate: (section: NavSection) => void;
  onEditTransaction: (tx: Transaction) => void;
  onRequestDeleteTransaction: (tx: Transaction) => void;
}

export function DashboardView({
  summary,
  isLoading,
  error,
  selectedMonth,
  onRetry,
  onNavigate,
  onEditTransaction,
  onRequestDeleteTransaction,
}: DashboardViewProps) {
  if (isLoading && !summary) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
        <h2 className="mt-3 text-sm font-semibold text-rose-900">
          Unable to load dashboard summary
        </h2>
        <p className="mt-1 text-xs text-rose-700">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  if (!summary) return null;

  const monthText = formatMonthLabel(selectedMonth);

  const metrics: SummaryMetric[] = [
    {
      id: 'balance',
      label: 'Total Balance',
      amount: summary.total_balance,
      subtitle: 'All-time net cash position',
    },
    {
      id: 'total_income',
      label: 'Total Income',
      amount: summary.total_income,
      subtitle: 'Cumulative recorded income',
    },
    {
      id: 'total_expenses',
      label: 'Total Expenses',
      amount: summary.total_expenses,
      subtitle: 'Cumulative recorded expenses',
    },
    {
      id: 'monthly_income',
      label: 'Monthly Income',
      amount: summary.monthly_income,
      changePercent: summary.income_change_percent,
      isPositiveTrendGood: true,
      subtitle: `${monthText} vs prior month`,
    },
    {
      id: 'monthly_spending',
      label: 'Monthly Spending',
      amount: summary.monthly_spending,
      changePercent: summary.spending_change_percent,
      isPositiveTrendGood: false,
      subtitle: `${monthText} vs prior month`,
    },
    {
      id: 'savings',
      label: 'Savings Summary',
      amount: summary.monthly_savings,
      subtitle: `${summary.savings_rate.toFixed(1)}% savings rate (${monthText})`,
    },
  ];

  return (
    <div className="space-y-6">
      <SummaryCardsGrid metrics={metrics} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MonthlySpendingChart data={summary.monthly_trend} />
        </div>
        <div className="xl:col-span-1">
          <ExpenseBreakdownCard
            items={summary.expense_breakdown}
            title={`Expense Breakdown (${monthText})`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentTransactions
            transactions={summary.recent_transactions}
            limit={6}
            onViewAll={() => onNavigate('transactions')}
            onEdit={onEditTransaction}
            onDelete={onRequestDeleteTransaction}
          />
        </div>
        <div className="xl:col-span-1">
          <BudgetOverviewCard
            budgets={summary.budget_overview}
            selectedMonth={selectedMonth}
            onViewBudgets={() => onNavigate('budgets')}
          />
        </div>
      </div>
    </div>
  );
}
