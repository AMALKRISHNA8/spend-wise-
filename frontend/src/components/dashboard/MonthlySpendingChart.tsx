import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyTrendPoint } from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';

type ChartRange = '6m' | '12m';

interface MonthlySpendingChartProps {
  data: MonthlyTrendPoint[];
  title?: string;
}

export function MonthlySpendingChart({
  data,
  title = 'Monthly Income vs. Expenses',
}: MonthlySpendingChartProps) {
  const [range, setRange] = useState<ChartRange>('12m');

  const visibleData = range === '6m' ? data.slice(-6) : data;
  const averageSpending =
    visibleData.length > 0
      ? visibleData.reduce((sum, item) => sum + item.expenses, 0) /
        visibleData.length
      : 0;

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Average monthly expenses:{' '}
            <span className="font-semibold text-slate-700 tabular-nums">
              {formatCurrency(averageSpending, false)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
              Income
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" />
              Expenses
            </span>
          </div>

          <div
            role="group"
            aria-label="Chart timeframe"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium"
          >
            {(['6m', '12m'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRange(option)}
                className={`rounded-md px-2.5 py-1 uppercase transition-colors ${
                  range === option
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={visibleData}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            barGap={6}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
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
              tickFormatter={(value: number) =>
                value >= 1000 ? `$${(value / 1000).toFixed(0)}k` : `$${value}`
              }
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const row = payload[0].payload as MonthlyTrendPoint;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
                    <p className="font-semibold text-slate-900">{row.label}</p>
                    <div className="mt-1.5 space-y-1 tabular-nums">
                      <p className="flex justify-between gap-4 text-emerald-700">
                        <span>Income:</span>
                        <span className="font-semibold">
                          {formatCurrency(row.income)}
                        </span>
                      </p>
                      <p className="flex justify-between gap-4 text-indigo-700">
                        <span>Expenses:</span>
                        <span className="font-semibold">
                          {formatCurrency(row.expenses)}
                        </span>
                      </p>
                      <p className="flex justify-between gap-4 border-t border-slate-100 pt-1 text-slate-700">
                        <span>Net Saved:</span>
                        <span className="font-semibold">
                          {formatCurrency(row.savings)}
                        </span>
                      </p>
                    </div>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="income"
              name="Income"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
            />
            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#4f46e5"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
