import {
  BUDGET_CATEGORIES,
  MONTHLY_SPENDING_DATA,
  SAMPLE_TRANSACTIONS,
  SUMMARY_METRICS,
} from '../../data/mockFinanceData';
import type { NavSection } from '../../types/finance';
import { BudgetOverviewCard } from '../dashboard/BudgetOverviewCard';
import { MonthlySpendingChart } from '../dashboard/MonthlySpendingChart';
import { RecentTransactions } from '../dashboard/RecentTransactions';
import { SummaryCardsGrid } from '../dashboard/SummaryCardsGrid';

interface DashboardViewProps {
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  return (
    <div className="space-y-6">
      <SummaryCardsGrid metrics={SUMMARY_METRICS} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MonthlySpendingChart data={MONTHLY_SPENDING_DATA} />
        </div>
        <div className="xl:col-span-1">
          <BudgetOverviewCard
            budgets={BUDGET_CATEGORIES}
            onViewBudgets={() => onNavigate('budgets')}
          />
        </div>
      </div>

      <RecentTransactions
        transactions={SAMPLE_TRANSACTIONS}
        limit={6}
        onViewAll={() => onNavigate('transactions')}
      />
    </div>
  );
}
