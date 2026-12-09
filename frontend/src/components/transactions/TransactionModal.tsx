import { X } from 'lucide-react';
import { useState } from 'react';
import type {
  Category,
  Transaction,
  TransactionPayload,
  TransactionType,
} from '../../types/finance';
import { getTodayIsoDate } from '../../utils/formatters';

interface TransactionModalProps {
  categories: Category[];
  initialTransaction?: Transaction | null;
  defaultType?: TransactionType;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: TransactionPayload, editId?: number) => Promise<void>;
}

const PAYMENT_METHODS = [
  'Checking ••4821',
  'Chase Sapphire',
  'Apple Card',
  'Direct Deposit',
  'Cash',
  'HSA Debit',
];

export function TransactionModal({
  categories,
  initialTransaction,
  defaultType = 'expense',
  isSubmitting,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const initialType = initialTransaction?.type ?? defaultType;
  const initialMatchingCats = categories.filter((c) => c.type === initialType);

  const [type, setType] = useState<TransactionType>(initialType);
  const [title, setTitle] = useState(initialTransaction?.title ?? '');
  const [amount, setAmount] = useState(
    initialTransaction ? String(initialTransaction.amount) : ''
  );
  const [categoryId, setCategoryId] = useState<number>(
    initialTransaction?.category_id ?? initialMatchingCats[0]?.id ?? 0
  );
  const [date, setDate] = useState(
    initialTransaction?.date ?? getTodayIsoDate()
  );
  const [paymentMethod, setPaymentMethod] = useState(
    initialTransaction?.payment_method ??
      (initialType === 'income' ? 'Direct Deposit' : 'Chase Sapphire')
  );
  const [description, setDescription] = useState(
    initialTransaction?.description ?? ''
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const availableCategories = categories.filter((c) => c.type === type);

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    setCategoryId(matching[0]?.id ?? 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);
    const trimmedMethod = paymentMethod.trim();

    if (!trimmedTitle) {
      setValidationError('Please enter a transaction title.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setValidationError('Amount must be greater than zero.');
      return;
    }
    if (!categoryId) {
      setValidationError('Please select a category.');
      return;
    }
    if (!date) {
      setValidationError('Please select a valid date.');
      return;
    }
    if (!trimmedMethod) {
      setValidationError('Please enter a payment method.');
      return;
    }

    await onSubmit(
      {
        title: trimmedTitle,
        amount: Math.round(numericAmount * 100) / 100,
        type,
        category_id: categoryId,
        date,
        payment_method: trimmedMethod,
        description: description.trim() || null,
      },
      initialTransaction?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="tx-modal-title" className="text-base font-semibold text-slate-900">
            {initialTransaction ? 'Edit Transaction' : 'New Transaction'}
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
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            {(['expense', 'income'] as const).map((option) => {
              const active = type === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleTypeSwitch(option)}
                  className={`rounded-lg py-2 text-xs font-semibold capitalize transition-colors ${
                    active
                      ? option === 'income'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {validationError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {validationError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'income' ? 'e.g., Acme Corp Payroll' : 'e.g., Whole Foods Market'
              }
              maxLength={120}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Amount (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Payment Method
              </label>
              <input
                type="text"
                list="payment-method-suggestions"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="e.g., Chase Sapphire"
                maxLength={60}
                required
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              <datalist id="payment-method-suggestions">
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Description <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes about this transaction..."
              maxLength={500}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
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
                : initialTransaction
                  ? 'Save Changes'
                  : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
