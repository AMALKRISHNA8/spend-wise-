import { AlertCircle, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ApiError, financeApi } from '../../api/client';
import type { MonthlyTrendPoint, ReportsData } from '../../types/finance';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ExpenseBreakdownCard } from '../dashboard/ExpenseBreakdownCard';
import { MonthlySpendingChart } from '../dashboard/MonthlySpendingChart';

interface ReportsViewProps {
  refreshKey: number;
}

export function ReportsView({ refreshKey }: ReportsViewProps) {
  const [startDate, setStartDate] = useState('2026-07-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [report, setReport] = useState<ReportsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let active = true;
    financeApi
      .getReports(startDate, endDate)
      .then((data) => {
        if (!active) return;
        setReport(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : 'Failed to load reports.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [startDate, endDate, refreshKey, retryToken]);

  const handleRetry = () => {
    setIsLoading(true);
    setRetryToken((n) => n + 1);
  };

  return (
    <div className="space-y-6">
      {/* Date range toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Report Date Window
          </h2>
          <p className="text-xs text-slate-500">
            All metrics and charts update dynamically from database records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="date"
            value={startDate}
            onChange={(e) => e.target.value && setStartDate(e.target.value)}
            aria-label="Report start date"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => e.target.value && setEndDate(e.target.value)}
            aria-label="Report end date"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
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

      {isLoading && !report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      ) : report ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-slate-500">Period Income</p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(report.total_income)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-slate-500">
                Period Expenses
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(report.total_expenses)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-slate-500">Net Savings</p>
              <p
                className={`mt-2 text-2xl font-bold tabular-nums ${
                  report.net_savings >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {formatCurrency(report.net_savings)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-slate-500">
                Savings Rate ({report.transaction_count} tx)
              </p>
              <p className="mt-2 text-2xl font-bold text-indigo-600 tabular-nums">
                {report.savings_rate.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <MonthlySpendingChart
                data={report.monthly_comparison}
                title="Income vs. Expense Comparison"
              />
            </div>
            <div className="xl:col-span-1">
              <ExpenseBreakdownCard
                items={report.category_breakdown}
                title="Category Spending Breakdown"
              />
            </div>
          </div>

          {/* Savings trend + top expenses */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 xl:col-span-2">
              <h2 className="text-base font-semibold text-slate-900">
                Monthly Savings Trend
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Net monthly cash retained after expenses
              </p>

              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={report.monthly_comparison}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="savingsFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) =>
                        v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
                      }
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || payload.length === 0) {
                          return null;
                        }
                        const pt = payload[0].payload as MonthlyTrendPoint;
                        return (
                          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
                            <p className="font-semibold text-slate-900">
                              {pt.label}
                            </p>
                            <p className="mt-1 font-medium text-emerald-700 tabular-nums">
                              Net Saved: {formatCurrency(pt.savings)}
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="savings"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#savingsFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 xl:col-span-1">
              <h2 className="text-base font-semibold text-slate-900">
                Largest Expenses
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Top outflows in selected range
              </p>

              {report.top_expenses.length === 0 ? (
                <p className="mt-6 text-xs text-slate-500">
                  No expenses in this date range.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {report.top_expenses.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {tx.title}
                        </p>
                        <p className="text-slate-500">
                          {tx.category_name} • {formatDate(tx.date)}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
