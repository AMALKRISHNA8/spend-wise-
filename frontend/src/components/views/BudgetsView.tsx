import { BUDGET_CATEGORIES } from '../../data/mockFinanceData';
import { formatCurrency } from '../../utils/formatters';

export function BudgetsView() {
  const totalAllocated = BUDGET_CATEGORIES.reduce(
    (sum, b) => sum + b.allocated,
    0
  );
  const totalSpent = BUDGET_CATEGORIES.reduce((sum, b) => sum + b.spent, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Monthly Budget Allocation
            </h2>
            <p className="text-xs text-slate-500">
              Total spent across tracked categories in December 2026
            </p>
          </div>
          <div className="text-sm tabular-nums text-slate-600">
            <strong className="font-bold text-slate-900">
              {formatCurrency(totalSpent, false)}
            </strong>{' '}
            of {formatCurrency(totalAllocated, false)} budgeted
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {BUDGET_CATEGORIES.map((budget) => {
          const percent = Math.round((budget.spent / budget.allocated) * 100);
          const remaining = budget.allocated - budget.spent;
          const isOver = remaining < 0;

          return (
            <article
              key={budget.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${budget.colorClass}`}
                >
                  {budget.category}
                </span>
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    isOver ? 'text-rose-600' : 'text-slate-500'
                  }`}
                >
                  {percent}% used
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between tabular-nums">
                <p className="text-xl font-bold text-slate-900">
                  {formatCurrency(budget.spent, false)}
                </p>
                <p className="text-xs text-slate-500">
                  Limit: {formatCurrency(budget.allocated, false)}
                </p>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  style={{ width: `${Math.min(100, percent)}%` }}
                  className={`h-full rounded-full ${
                    isOver ? 'bg-rose-500' : budget.barColorClass
                  }`}
                />
              </div>

              <p
                className={`mt-3 text-xs font-medium tabular-nums ${
                  isOver ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {isOver
                  ? `${formatCurrency(Math.abs(remaining), false)} over budget`
                  : `${formatCurrency(remaining, false)} remaining`}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
