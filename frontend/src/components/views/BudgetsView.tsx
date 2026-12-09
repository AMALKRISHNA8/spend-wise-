import {
  AlertCircle,
  AlertTriangle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ApiError, financeApi } from '../../api/client';
import type { Budget } from '../../types/finance';
import { formatCurrency, formatMonthLabel } from '../../utils/formatters';

interface BudgetsViewProps {
  selectedMonth: string;
  refreshKey: number;
  onCreateBudget: () => void;
  onEditBudget: (budget: Budget) => void;
  onRequestDeleteBudget: (budget: Budget) => void;
}

export function BudgetsView({
  selectedMonth,
  refreshKey,
  onCreateBudget,
  onEditBudget,
  onRequestDeleteBudget,
}: BudgetsViewProps) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let active = true;
    financeApi
      .getBudgets(selectedMonth)
      .then((rows) => {
        if (!active) return;
        setBudgets(rows);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : 'Failed to load budgets.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedMonth, refreshKey, retryToken]);

  const handleRetry = () => {
    setIsLoading(true);
    setRetryToken((n) => n + 1);
  };

  const totalAllocated = budgets.reduce((sum, b) => sum + b.amount_limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalAllocated - totalSpent;
  const warningCount = budgets.filter((b) => b.status === 'warning').length;
  const exceededCount = budgets.filter((b) => b.status === 'exceeded').length;

  return (
    <div className="space-y-6">
      {/* Header summary card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {formatMonthLabel(selectedMonth)} Budgets
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Allocated{' '}
              <strong className="text-slate-800 tabular-nums">
                {formatCurrency(totalAllocated, false)}
              </strong>{' '}
              • Spent{' '}
              <strong className="text-slate-800 tabular-nums">
                {formatCurrency(totalSpent, false)}
              </strong>{' '}
              •{' '}
              <strong
                className={`tabular-nums ${
                  totalRemaining < 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {totalRemaining < 0
                  ? `${formatCurrency(Math.abs(totalRemaining), false)} over`
                  : `${formatCurrency(totalRemaining, false)} remaining`}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onCreateBudget}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            New Budget
          </button>
        </div>

        {(warningCount > 0 || exceededCount > 0) && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              {exceededCount > 0 &&
                `${exceededCount} ${exceededCount === 1 ? 'category has' : 'categories have'} exceeded 100% of the budget. `}
              {warningCount > 0 &&
                `${warningCount} ${warningCount === 1 ? 'category is' : 'categories are'} at or above 80% usage.`}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 font-semibold underline"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No category budgets configured for {formatMonthLabel(selectedMonth)}.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Create a monthly limit for groceries, dining, or utilities to start
            tracking consumption.
          </p>
          <button
            type="button"
            onClick={onCreateBudget}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create First Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {budgets.map((budget) => {
            const isWarning = budget.status === 'warning';
            const isExceeded = budget.status === 'exceeded';
            const barColor = isExceeded
              ? '#e11d48'
              : isWarning
                ? '#f59e0b'
                : budget.category_color;

            return (
              <article
                key={budget.id}
                className={`rounded-2xl border bg-white p-5 shadow-xs ${
                  isExceeded
                    ? 'border-rose-200'
                    : isWarning
                      ? 'border-amber-200'
                      : 'border-slate-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: budget.category_color }}
                    />
                    <h3 className="text-sm font-semibold text-slate-900">
                      {budget.category_name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditBudget(budget)}
                      aria-label={`Edit ${budget.category_name} budget`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDeleteBudget(budget)}
                      aria-label={`Delete ${budget.category_name} budget`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between tabular-nums">
                  <p className="text-xl font-bold text-slate-900">
                    {formatCurrency(budget.spent)}
                  </p>
                  <p className="text-xs text-slate-500">
                    of {formatCurrency(budget.amount_limit)}
                  </p>
                </div>

                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{
                      width: `${Math.min(100, budget.percentage_consumed)}%`,
                      backgroundColor: barColor,
                    }}
                    className="h-full rounded-full transition-all duration-300"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-medium tabular-nums ${
                      isExceeded
                        ? 'text-rose-600'
                        : isWarning
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {isExceeded
                      ? `${formatCurrency(Math.abs(budget.remaining))} over budget`
                      : `${formatCurrency(budget.remaining)} remaining`}
                  </span>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isExceeded
                        ? 'bg-rose-50 text-rose-700'
                        : isWarning
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {budget.percentage_consumed}%
                    {isExceeded ? ' • Exceeded' : isWarning ? ' • Warning' : ''}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
