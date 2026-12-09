import {
  AlertCircle,
  ArrowDownUp,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ApiError, financeApi } from '../../api/client';
import type {
  Category,
  Transaction,
  TransactionFilters,
  TransactionListResponse,
  TransactionType,
} from '../../types/finance';
import { formatCurrency } from '../../utils/formatters';
import { RecentTransactions } from '../dashboard/RecentTransactions';

interface TransactionsViewProps {
  categories: Category[];
  refreshKey: number;
  onOpenNewModal: (type?: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
  onRequestDeleteTransaction: (tx: Transaction) => void;
}

export function TransactionsView({
  categories,
  refreshKey,
  onOpenNewModal,
  onEditTransaction,
  onRequestDeleteTransaction,
}: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'' | TransactionType>('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'title' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [data, setData] = useState<TransactionListResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const filters: TransactionFilters = {
      search,
      type: typeFilter,
      category_id: categoryId,
      start_date: startDate,
      end_date: endDate,
      sort_by: sortBy,
      sort_order: sortOrder,
    };

    try {
      const response = await financeApi.getTransactions(filters);
      setData(response);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load transactions.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, typeFilter, categoryId, startDate, endDate, sortBy, sortOrder]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTransactions();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadTransactions, refreshKey]);

  const handleResetFilters = () => {
    setSearch('');
    setTypeFilter('');
    setCategoryId('');
    setStartDate('');
    setEndDate('');
    setSortBy('date');
    setSortOrder('desc');
  };

  const filteredCategories = typeFilter
    ? categories.filter((c) => c.type === typeFilter)
    : categories;

  return (
    <div className="space-y-5">
      {/* Quick actions & totals bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
          <span className="text-slate-500">
            Showing <strong className="text-slate-900">{data?.total ?? 0}</strong>{' '}
            records
          </span>
          <span className="text-emerald-700">
            Income:{' '}
            <strong className="font-semibold">
              {formatCurrency(data?.total_income ?? 0)}
            </strong>
          </span>
          <span className="text-rose-700">
            Expenses:{' '}
            <strong className="font-semibold">
              {formatCurrency(data?.total_expenses ?? 0)}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenNewModal('income')}
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Income
          </button>
          <button
            type="button"
            onClick={() => onOpenNewModal('expense')}
            className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Filter & sort toolbar */}
      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, notes, or card..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as '' | TransactionType);
              setCategoryId('');
            }}
            aria-label="Filter by transaction type"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Types (Income & Expense)</option>
            <option value="income">Income Only</option>
            <option value="expense">Expenses Only</option>
          </select>

          <select
            value={categoryId}
            onChange={(e) =>
              setCategoryId(e.target.value ? Number(e.target.value) : '')
            }
            aria-label="Filter by category"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {filteredCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.type})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <ArrowDownUp className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <select
                value={`${sortBy}:${sortOrder}`}
                onChange={(e) => {
                  const [nextBy, nextOrder] = e.target.value.split(':') as [
                    'date' | 'amount' | 'title' | 'category',
                    'asc' | 'desc',
                  ];
                  setSortBy(nextBy);
                  setSortOrder(nextOrder);
                }}
                aria-label="Sort transactions"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="date:desc">Date (Newest first)</option>
                <option value="date:asc">Date (Oldest first)</option>
                <option value="amount:desc">Amount (Highest first)</option>
                <option value="amount:asc">Amount (Lowest first)</option>
                <option value="title:asc">Title (A–Z)</option>
                <option value="category:asc">Category (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-medium">Date range:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <span>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            Reset filters
          </button>
        </div>
      </div>

      {/* Results */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadTransactions()}
            className="inline-flex items-center gap-1 font-semibold underline"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {isLoading && !data ? (
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : data && data.items.length > 0 ? (
        <RecentTransactions
          transactions={data.items}
          limit={0}
          title={`Transactions (${data.total})`}
          subtitle="Click edit or delete on any row to update your ledger"
          onEdit={onEditTransaction}
          onDelete={onRequestDeleteTransaction}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No transactions match your current filters.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try resetting your search filters or add a new transaction.
          </p>
        </div>
      )}
    </div>
  );
}
