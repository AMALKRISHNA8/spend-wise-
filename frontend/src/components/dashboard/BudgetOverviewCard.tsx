import { AlertTriangle } from 'lucide-react';
import type { Budget } from '../../types/finance';
import { formatCurrency, formatMonthLabel } from '../../utils/formatters';

interface BudgetOverviewCardProps {
  budgets: Budget[];
  selectedMonth: string;
  onViewBudgets?: () => void;
}

export function BudgetOverviewCard({
  budgets,
  selectedMonth,
  onViewBudgets,
}: BudgetOverviewCardProps) {
  const previewBudgets = budgets.slice(0, 5);
  const flaggedCount = budgets.filter((b) => b.status !== 'ok').length;

  return (
    <section
      aria-label="Monthly budgets overview"
      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Budget Overview
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatMonthLabel(selectedMonth)} category limits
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

        {previewBudgets.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
            No budgets set for {formatMonthLabel(selectedMonth)}.
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {previewBudgets.map((item) => {
              const barColor =
                item.status === 'exceeded'
                  ? '#e11d48'
                  : item.status === 'warning'
                    ? '#f59e0b'
                    : item.category_color;

              return (
                <div key={item.id}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-slate-700">
                        {item.category_name}
                      </span>
                      {item.status === 'warning' && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          {item.percentage_consumed}%
                        </span>
                      )}
                      {item.status === 'exceeded' && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Over
                        </span>
                      )}
                    </div>

                    <span className="tabular-nums text-slate-500">
                      <strong
                        className={`font-semibold ${
                          item.status === 'exceeded'
                            ? 'text-rose-600'
                            : 'text-slate-900'
                        }`}
                      >
                        {formatCurrency(item.spent, false)}
                      </strong>{' '}
                      / {formatCurrency(item.amount_limit, false)}
                    </span>
                  </div>

                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{
                        width: `${Math.min(100, item.percentage_consumed)}%`,
                        backgroundColor: barColor,
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
        <p className="font-medium text-slate-800">Threshold Alerts</p>
        <p className="mt-1 leading-relaxed text-slate-500">
          {budgets.length === 0
            ? 'Create category budgets to monitor spending thresholds automatically.'
            : flaggedCount > 0
              ? `${flaggedCount} of ${budgets.length} categories have reached 80% or exceeded their monthly limit.`
              : `All ${budgets.length} budgeted categories are comfortably under 80% usage.`}
        </p>
      </div>
    </section>
  );
}
