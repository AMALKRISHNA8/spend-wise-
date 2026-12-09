import { X } from 'lucide-react';
import { useState } from 'react';
import type { Budget, BudgetPayload, Category } from '../../types/finance';

interface BudgetModalProps {
  categories: Category[];
  defaultMonth: string;
  initialBudget?: Budget | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: BudgetPayload, editId?: number) => Promise<void>;
}

export function BudgetModal({
  categories,
  defaultMonth,
  initialBudget,
  isSubmitting,
  onClose,
  onSubmit,
}: BudgetModalProps) {
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const [categoryId, setCategoryId] = useState<number>(
    initialBudget?.category_id ?? expenseCategories[0]?.id ?? 0
  );
  const [month, setMonth] = useState(initialBudget?.month ?? defaultMonth);
  const [amountLimit, setAmountLimit] = useState(
    initialBudget ? String(initialBudget.amount_limit) : ''
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const numericLimit = Number(amountLimit);
    if (!categoryId) {
      setValidationError('Please choose an expense category.');
      return;
    }
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      setValidationError('Please pick a valid month.');
      return;
    }
    if (!Number.isFinite(numericLimit) || numericLimit <= 0) {
      setValidationError('Budget limit must be greater than zero.');
      return;
    }

    await onSubmit(
      {
        category_id: categoryId,
        month,
        amount_limit: Math.round(numericLimit * 100) / 100,
      },
      initialBudget?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="budget-modal-title" className="text-base font-semibold text-slate-900">
            {initialBudget ? 'Edit Category Budget' : 'Create Monthly Budget'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {validationError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {validationError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Expense Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Month
            </label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Monthly Limit (USD)
            </label>
            <input
              type="number"
              step="0.01"
              min="1"
              value={amountLimit}
              onChange={(e) => setAmountLimit(e.target.value)}
              placeholder="e.g., 500.00"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSubmitting
                ? 'Saving...'
                : initialBudget
                  ? 'Save Changes'
                  : 'Create Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
