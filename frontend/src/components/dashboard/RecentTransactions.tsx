import {
  ArrowDownLeft,
  ArrowUpRight,
  Car,
  Coffee,
  Film,
  HeartPulse,
  Home,
  Repeat,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { Transaction, TransactionCategory } from '../../types/finance';
import { formatCurrency, formatDate } from '../../utils/formatters';

const CATEGORY_ICONS: Record<
  TransactionCategory,
  ComponentType<{ className?: string }>
> = {
  Salary: ArrowDownLeft,
  Freelance: ArrowDownLeft,
  Housing: Home,
  Groceries: ShoppingBag,
  'Dining Out': Coffee,
  Transportation: Car,
  Utilities: Zap,
  Entertainment: Film,
  Healthcare: HeartPulse,
  Subscriptions: Repeat,
};

interface RecentTransactionsProps {
  transactions: Transaction[];
  limit?: number;
  title?: string;
  onViewAll?: () => void;
}

export function RecentTransactions({
  transactions,
  limit = 6,
  title = 'Recent Transactions',
  onViewAll,
}: RecentTransactionsProps) {
  const visibleTransactions = limit
    ? transactions.slice(0, limit)
    : transactions;

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-slate-200/80 bg-white shadow-xs"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Latest account activity across connected cards and checking
          </p>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            View all
          </button>
        )}
      </div>

      <div className="divide-y divide-slate-100">
        {visibleTransactions.map((tx) => {
          const Icon = CATEGORY_ICONS[tx.category] ?? ArrowUpRight;
          const isIncome = tx.type === 'income';

          return (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/70 sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isIncome
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {tx.merchant}
                    </p>
                    {tx.status === 'pending' && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        Pending
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-slate-500">
                    {tx.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-6">
                <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 md:inline-flex">
                  {tx.category}
                </span>

                <div className="hidden text-right text-xs text-slate-500 sm:block">
                  <p className="font-medium text-slate-700">
                    {formatDate(tx.date)}
                  </p>
                  <p>{tx.account}</p>
                </div>

                <div className="text-right tabular-nums">
                  <p
                    className={`text-sm font-semibold ${
                      isIncome ? 'text-emerald-600' : 'text-slate-900'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </p>
                  <p className="text-[11px] text-slate-400 sm:hidden">
                    {formatDate(tx.date)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
