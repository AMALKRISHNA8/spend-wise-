import { MONTHLY_SPENDING_DATA } from '../../data/mockFinanceData';
import { formatCurrency } from '../../utils/formatters';
import { MonthlySpendingChart } from '../dashboard/MonthlySpendingChart';

export function ReportsView() {
  const annualIncome = MONTHLY_SPENDING_DATA.reduce(
    (sum, point) => sum + point.income,
    0
  );
  const annualExpenses = MONTHLY_SPENDING_DATA.reduce(
    (sum, point) => sum + point.expenses,
    0
  );
  const annualSavings = annualIncome - annualExpenses;
  const savingsRate = (annualSavings / annualIncome) * 100;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Annual Income (2026)
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(annualIncome, false)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Annual Spending (2026)
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(annualExpenses, false)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Net Savings ({savingsRate.toFixed(1)}% rate)
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-600 tabular-nums">
            {formatCurrency(annualSavings, false)}
          </p>
        </div>
      </div>

      <MonthlySpendingChart data={MONTHLY_SPENDING_DATA} />
    </div>
  );
}
