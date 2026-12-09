import { Calendar, Menu, Plus } from 'lucide-react';
import type { NavSection } from '../../types/finance';

interface SectionMeta {
  title: string;
  subtitle: string;
}

const SECTION_META: Record<NavSection, SectionMeta> = {
  dashboard: {
    title: 'Financial Dashboard',
    subtitle: 'Real-time overview of balances, cash flow, budgets, and activity.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Add, edit, filter, and manage all income and expense entries.',
  },
  budgets: {
    title: 'Budgets',
    subtitle: 'Set monthly category limits and track spending thresholds.',
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Analyze category breakdowns, monthly cash flow, and savings trends.',
  },
};

interface HeaderProps {
  activeSection: NavSection;
  selectedMonth: string;
  onChangeMonth: (month: string) => void;
  onOpenMobileMenu: () => void;
  onAddTransaction: () => void;
}

export function Header({
  activeSection,
  selectedMonth,
  onChangeMonth,
  onOpenMobileMenu,
  onAddTransaction,
}: HeaderProps) {
  const meta = SECTION_META[activeSection];

  return (
    <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {(activeSection === 'dashboard' || activeSection === 'budgets') && (
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => e.target.value && onChangeMonth(e.target.value)}
              aria-label="Selected month"
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
            />
          </label>
        )}

        <button
          type="button"
          onClick={onAddTransaction}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
}
