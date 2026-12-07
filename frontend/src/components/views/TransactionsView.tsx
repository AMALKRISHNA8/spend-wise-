import { Search } from 'lucide-react';
import { useState } from 'react';
import { SAMPLE_TRANSACTIONS } from '../../data/mockFinanceData';
import type { TransactionType } from '../../types/finance';
import { RecentTransactions } from '../dashboard/RecentTransactions';

type TypeFilter = 'all' | TransactionType;

export function TransactionsView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');

  const filteredTransactions = SAMPLE_TRANSACTIONS.filter((tx) => {
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const matchesQuery =
      normalizedQuery === '' ||
      tx.merchant.toLowerCase().includes(normalizedQuery) ||
      tx.category.toLowerCase().includes(normalizedQuery) ||
      tx.description.toLowerCase().includes(normalizedQuery);

    return matchesType && matchesQuery;
  });

  return (
    <div className="space-y-5">
      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search merchant or category..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter transactions by type"
          className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-medium"
        >
          {(['all', 'income', 'expense'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setTypeFilter(filter)}
              className={`rounded-lg px-3 py-1.5 capitalize transition-colors ${
                typeFilter === filter
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {filteredTransactions.length > 0 ? (
        <RecentTransactions
          transactions={filteredTransactions}
          limit={0}
          title={`All Transactions (${filteredTransactions.length})`}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No transactions match your current filter.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing the search box or switching the transaction type filter.
          </p>
        </div>
      )}
    </div>
  );
}
