import type { BudgetCategory } from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';

interface BudgetOverviewCardProps {
  budgets: BudgetCategory[];
  onViewBudgets?: () => void;
}

export function BudgetOverviewCard({
  budgets,
  onViewBudgets,
}: BudgetOverviewCardProps) {
  const previewBudgets = budgets.slice(0, 4);

  return (
    <section
      aria-label="Monthly budgets overview"
      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Budget Health
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              December category limits
            </p>
          </div>

          {onViewBudgets && (
            <button
              type="button"
              onClick={onViewBudgets}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage
            </button>
          )}
        </div>

        <div className="mt-5 space-y-4">
          {previewBudgets.map((item) => {
            const percentUsed = Math.round((item.spent / item.allocated) * 100);
            const isOverBudget = item.spent > item.allocated;

            return (
              <div key={item.id}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {item.category}
                  </span>
                  <span className="tabular-nums text-slate-500">
                    <strong
                      className={`font-semibold ${
                        isOverBudget ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {formatCurrency(item.spent, false)}
                    </strong>{' '}
                    / {formatCurrency(item.allocated, false)}
                  </span>
                </div>

                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{ width: `${Math.min(100, percentUsed)}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOverBudget ? 'bg-rose-500' : item.barColorClass
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
        <p className="font-medium text-slate-800">Spending Insight</p>
        <p className="mt-1 leading-relaxed text-slate-500">
          You are within budget on 5 of 6 categories this month, saving 39.8% of
          your monthly income.
        </p>
      </div>
    </section>
  );
}
