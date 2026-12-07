import { useState } from 'react';
import type { MonthlySpendingPoint } from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';

type ChartRange = '6m' | '12m';

interface MonthlySpendingChartProps {
  data: MonthlySpendingPoint[];
}

const CHART_MAX_VALUE = 8000;
const Y_AXIS_TICKS = [8000, 6000, 4000, 2000, 0];

export function MonthlySpendingChart({ data }: MonthlySpendingChartProps) {
  const [range, setRange] = useState<ChartRange>('12m');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const visibleData = range === '6m' ? data.slice(-6) : data;
  const averageSpending =
    visibleData.reduce((sum, item) => sum + item.expenses, 0) /
    visibleData.length;

  const activePoint =
    visibleData.find((item) => item.month === hoveredMonth) ??
    visibleData[visibleData.length - 1];

  return (
    <section
      aria-label="Monthly spending chart"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Chart header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Spending Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Average monthly expenses:{' '}
            <span className="font-semibold text-slate-700 tabular-nums">
              {formatCurrency(averageSpending, false)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Legend */}
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
              Income
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" />
              Spending
            </span>
          </div>

          {/* Range toggle */}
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

      {/* Highlighted month summary bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-slate-700">
          {activePoint.month} 2026 Breakdown
        </span>
        <div className="flex flex-wrap items-center gap-4 tabular-nums">
          <span className="text-slate-600">
            Income:{' '}
            <strong className="font-semibold text-emerald-700">
              {formatCurrency(activePoint.income, false)}
            </strong>
          </span>
          <span className="text-slate-600">
            Spent:{' '}
            <strong className="font-semibold text-indigo-700">
              {formatCurrency(activePoint.expenses, false)}
            </strong>
          </span>
          <span className="text-slate-600">
            Saved:{' '}
            <strong className="font-semibold text-slate-900">
              {formatCurrency(activePoint.savings, false)}
            </strong>
          </span>
        </div>
      </div>

      {/* Bar chart area */}
      <div className="mt-5 overflow-x-auto pb-1">
        <div className="min-w-[480px]">
          <div className="relative flex h-56 gap-3">
            {/* Y-Axis labels */}
            <div className="flex flex-col justify-between pb-6 text-right text-[11px] font-medium text-slate-400 tabular-nums">
              {Y_AXIS_TICKS.map((tick) => (
                <span key={tick}>{`$${tick / 1000}k`}</span>
              ))}
            </div>

            {/* Gridlines & bar columns */}
            <div className="relative flex-1">
              {/* Horizontal dashed gridlines */}
              <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                {Y_AXIS_TICKS.map((tick) => (
                  <div
                    key={tick}
                    className="w-full border-b border-dashed border-slate-200/80"
                  />
                ))}
              </div>

              {/* Monthly column pairs */}
              <div className="relative z-10 flex h-full items-end justify-between gap-2 px-1">
                {visibleData.map((point) => {
                  const incomeHeightPct = Math.min(
                    100,
                    (point.income / CHART_MAX_VALUE) * 100
                  );
                  const expenseHeightPct = Math.min(
                    100,
                    (point.expenses / CHART_MAX_VALUE) * 100
                  );
                  const isActive = activePoint.month === point.month;

                  return (
                    <button
                      key={point.month}
                      type="button"
                      onMouseEnter={() => setHoveredMonth(point.month)}
                      onFocus={() => setHoveredMonth(point.month)}
                      onClick={() => setHoveredMonth(point.month)}
                      aria-label={`${point.month}: income ${formatCurrency(point.income, false)}, spending ${formatCurrency(point.expenses, false)}`}
                      className={`group flex h-full flex-1 flex-col items-center justify-end rounded-lg px-1 pt-2 transition-colors focus:outline-none ${
                        isActive ? 'bg-slate-100/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex h-[calc(100%-1.5rem)] w-full items-end justify-center gap-1">
                        <div
                          style={{ height: `${incomeHeightPct}%` }}
                          className="w-2.5 rounded-t-sm bg-emerald-400/90 transition-all duration-300 group-hover:bg-emerald-500 sm:w-3"
                        />
                        <div
                          style={{ height: `${expenseHeightPct}%` }}
                          className="w-2.5 rounded-t-sm bg-indigo-500 transition-all duration-300 group-hover:bg-indigo-600 sm:w-3"
                        />
                      </div>

                      <span
                        className={`mt-2 text-[11px] font-medium ${
                          isActive ? 'text-slate-900' : 'text-slate-500'
                        }`}
                      >
                        {point.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
