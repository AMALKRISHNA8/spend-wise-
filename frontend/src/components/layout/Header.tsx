import { Calendar, Menu } from 'lucide-react';
import type { NavSection } from '../../types/finance';

interface SectionMeta {
  title: string;
  subtitle: string;
}

const SECTION_META: Record<NavSection, SectionMeta> = {
  dashboard: {
    title: 'Financial Dashboard',
    subtitle: 'Track your cash flow, monthly spending, and recent activity.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Review and filter your recent income and expense records.',
  },
  budgets: {
    title: 'Budgets',
    subtitle: 'Monitor monthly spending limits across your categories.',
  },
  reports: {
    title: 'Reports',
    subtitle: 'Analyze annual cash flow trends and savings performance.',
  },
};

interface HeaderProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
}

export function Header({ activeSection, onOpenMobileMenu }: HeaderProps) {
  const meta = SECTION_META[activeSection];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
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

      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
        <Calendar className="h-3.5 w-3.5 text-slate-400" />
        <span>Dec 2026</span>
      </div>
    </header>
  );
}
