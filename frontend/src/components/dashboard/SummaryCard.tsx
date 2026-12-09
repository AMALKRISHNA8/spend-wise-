import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  CreditCard,
  Landmark,
  PiggyBank,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { SummaryMetric, SummaryMetricId } from '../../types/finance';
import { formatCurrency, formatSignedPercent } from '../../utils/formatters';

interface CardTheme {
  icon: ComponentType<{ className?: string }>;
  iconWrapperClass: string;
  iconClass: string;
  accentBorderClass: string;
}

const CARD_THEMES: Record<SummaryMetricId, CardTheme> = {
  balance: {
    icon: Landmark,
    iconWrapperClass: 'bg-indigo-50',
    iconClass: 'text-indigo-600',
    accentBorderClass: 'border-t-indigo-500',
  },
  total_income: {
    icon: Wallet,
    iconWrapperClass: 'bg-emerald-50',
    iconClass: 'text-emerald-600',
    accentBorderClass: 'border-t-emerald-500',
  },
  total_expenses: {
    icon: CreditCard,
    iconWrapperClass: 'bg-rose-50',
    iconClass: 'text-rose-600',
    accentBorderClass: 'border-t-rose-500',
  },
  monthly_income: {
    icon: TrendingUp,
    iconWrapperClass: 'bg-teal-50',
    iconClass: 'text-teal-600',
    accentBorderClass: 'border-t-teal-500',
  },
  monthly_spending: {
    icon: CalendarRange,
    iconWrapperClass: 'bg-amber-50',
    iconClass: 'text-amber-600',
    accentBorderClass: 'border-t-amber-500',
  },
  savings: {
    icon: PiggyBank,
    iconWrapperClass: 'bg-sky-50',
    iconClass: 'text-sky-600',
    accentBorderClass: 'border-t-sky-500',
  },
};

interface SummaryCardProps {
  metric: SummaryMetric;
}

export function SummaryCard({ metric }: SummaryCardProps) {
  const { icon: Icon, iconWrapperClass, iconClass, accentBorderClass } =
    CARD_THEMES[metric.id];

  const hasDelta =
    metric.changePercent !== undefined && metric.changePercent !== null;
  const delta = metric.changePercent ?? 0;
  const isUp = delta >= 0;
  const isFavorable =
    (isUp && Boolean(metric.isPositiveTrendGood)) ||
    (!isUp && !metric.isPositiveTrendGood);
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <article
      className={`rounded-2xl border border-slate-200/80 border-t-2 ${accentBorderClass} bg-white p-5 shadow-xs transition-shadow hover:shadow-sm`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {metric.label}
          </p>
          <p
            className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${
              metric.id === 'balance' && metric.amount < 0
                ? 'text-rose-600'
                : 'text-slate-900'
            }`}
          >
            {formatCurrency(metric.amount)}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconWrapperClass}`}
        >
          <Icon className={`h-5 w-5 ${iconClass}`} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {hasDelta ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
              isFavorable
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            <TrendIcon className="h-3.5 w-3.5" />
            {formatSignedPercent(delta)}
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            Live DB
          </span>
        )}
        <span className="truncate text-xs text-slate-500">{metric.subtitle}</span>
      </div>
    </article>
  );
}
