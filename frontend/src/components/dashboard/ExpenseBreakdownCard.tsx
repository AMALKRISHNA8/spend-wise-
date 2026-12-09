import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategoryBreakdownItem } from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';

interface ExpenseBreakdownCardProps {
  items: CategoryBreakdownItem[];
  title?: string;
}

export function ExpenseBreakdownCard({
  items,
  title = 'Expense Breakdown by Category',
}: ExpenseBreakdownCardProps) {
  const totalExpenses = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section
      aria-label={title}
      className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Total:{' '}
              <span className="font-semibold text-slate-700 tabular-nums">
                {formatCurrency(totalExpenses)}
              </span>
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
            No expenses recorded for this period yet.
          </div>
        ) : (
          <>
            <div className="mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={items}
                    dataKey="amount"
                    nameKey="category_name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {items.map((item) => (
                      <Cell key={item.category_id} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const entry = payload[0].payload as CategoryBreakdownItem;
                      return (
                        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
                          <p className="font-semibold text-slate-900">
                            {entry.category_name}
                          </p>
                          <p className="mt-0.5 text-slate-600 tabular-nums">
                            {formatCurrency(entry.amount)} ({entry.percentage}%)
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.category_id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-slate-700">
                      {item.category_name}
                    </span>
                  </div>
                  <div className="shrink-0 tabular-nums text-slate-600">
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(item.amount, false)}
                    </span>{' '}
                    <span className="text-slate-400">({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
