import {
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  Landmark,
  PiggyBank,
  TrendingUp,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { SummaryMetric, SummaryMetricId } from '../../types/finance';
import { formatCurrency, formatSignedPercent } from '../../utils/formatters';

interface CardTheme {
  icon: ComponentType<{ className?: string }>;
  iconWrapperClass: string;
  iconClass: string;
}

const CARD_THEMES: Record<SummaryMetricId, CardTheme> = {
  balance: {
    icon: Landmark,
    iconWrapperClass: 'bg-indigo-50',
    iconClass: 'text-indigo-600',
  },
  income: {
    icon: TrendingUp,
    iconWrapperClass: 'bg-emerald-50',
    iconClass: 'text-emerald-600',
  },
  expenses: {
    icon: CreditCard,
    iconWrapperClass: 'bg-rose-50',
    iconClass: 'text-rose-600',
  },
  savings: {
    icon: PiggyBank,
    iconWrapperClass: 'bg-sky-50',
    iconClass: 'text-sky-600',
  },
};

interface SummaryCardProps {
  metric: SummaryMetric;
}

export function SummaryCard({ metric }: SummaryCardProps) {
  const { icon: Icon, iconWrapperClass, iconClass } = CARD_THEMES[metric.id];

  const isFavorableChange =
    (metric.trend === 'up' && metric.isPositiveTrendGood) ||
    (metric.trend === 'down' && !metric.isPositiveTrendGood);

  const TrendIcon = metric.trend === 'up' ? ArrowUpRight : ArrowDownRight;

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{metric.label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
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
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
            isFavorableChange
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          <TrendIcon className="h-3.5 w-3.5" />
          {formatSignedPercent(metric.changePercent)}
        </span>
        <span className="truncate text-xs text-slate-500">{metric.subtitle}</span>
      </div>
    </article>
  );
}
