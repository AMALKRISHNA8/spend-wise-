import { useCallback, useEffect, useState } from 'react';
import { ApiError, financeApi } from './api/client';
import { BudgetModal } from './components/budgets/BudgetModal';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { ToastStack, type ToastMessage } from './components/common/ToastStack';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { TransactionModal } from './components/transactions/TransactionModal';
import { BudgetsView } from './components/views/BudgetsView';
import { DashboardView } from './components/views/DashboardView';
import { ReportsView } from './components/views/ReportsView';
import { TransactionsView } from './components/views/TransactionsView';
import type {
  Budget,
  BudgetPayload,
  Category,
  DashboardSummary,
  NavSection,
  Transaction,
  TransactionPayload,
  TransactionType,
} from './types/finance';
import { getCurrentYearMonth } from './utils/formatters';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentYearMonth);

  const [categories, setCategories] = useState<Category[]>([]);
  const [dashboardSummary, setDashboardSummary] =
    useState<DashboardSummary | null>(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [defaultTxType, setDefaultTxType] = useState<TransactionType>('expense');
  const [isSubmittingTx, setIsSubmittingTx] = useState(false);

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [isSubmittingBudget, setIsSubmittingBudget] = useState(false);

  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    let active = true;
    financeApi
      .getCategories()
      .then((cats) => {
        if (active) setCategories(cats);
      })
      .catch((err) => {
        if (!active) return;
        pushToast(
          'error',
          err instanceof ApiError ? err.message : 'Failed to load categories.'
        );
      });
    return () => {
      active = false;
    };
  }, [pushToast]);

  useEffect(() => {
    let active = true;
    financeApi
      .getDashboardSummary(selectedMonth)
      .then((summary) => {
        if (!active) return;
        setDashboardSummary(summary);
        setDashboardError(null);
      })
      .catch((err) => {
        if (!active) return;
        setDashboardError(
          err instanceof ApiError
            ? err.message
            : 'Could not reach SpendWise API server.'
        );
      })
      .finally(() => {
        if (active) setIsDashboardLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedMonth, refreshKey]);

  const triggerRefresh = () => {
    setIsDashboardLoading(true);
    setRefreshKey((k) => k + 1);
  };

  const openNewTransactionModal = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setDefaultTxType(type);
    setTxModalOpen(true);
  };

  const openEditTransactionModal = (tx: Transaction) => {
    setEditingTx(tx);
    setDefaultTxType(tx.type);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = async (
    payload: TransactionPayload,
    editId?: number
  ) => {
    setIsSubmittingTx(true);
    try {
      if (editId) {
        await financeApi.updateTransaction(editId, payload);
        pushToast('success', 'Transaction updated successfully.');
      } else {
        await financeApi.createTransaction(payload);
        pushToast('success', 'Transaction added to your ledger.');
      }
      setTxModalOpen(false);
      setEditingTx(null);
      triggerRefresh();
    } catch (err) {
      pushToast(
        'error',
        err instanceof ApiError ? err.message : 'Failed to save transaction.'
      );
    } finally {
      setIsSubmittingTx(false);
    }
  };

  const handleConfirmDeleteTransaction = async () => {
    if (!deletingTx) return;
    setIsDeleting(true);
    try {
      await financeApi.deleteTransaction(deletingTx.id);
      pushToast('success', `Deleted "${deletingTx.title}".`);
      setDeletingTx(null);
      triggerRefresh();
    } catch (err) {
      pushToast(
        'error',
        err instanceof ApiError ? err.message : 'Failed to delete transaction.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const openNewBudgetModal = () => {
    setEditingBudget(null);
    setBudgetModalOpen(true);
  };

  const openEditBudgetModal = (budget: Budget) => {
    setEditingBudget(budget);
    setBudgetModalOpen(true);
  };

  const handleSaveBudget = async (payload: BudgetPayload, editId?: number) => {
    setIsSubmittingBudget(true);
    try {
      if (editId) {
        await financeApi.updateBudget(editId, payload);
        pushToast('success', 'Budget updated successfully.');
      } else {
        await financeApi.createBudget(payload);
        pushToast('success', 'Monthly budget created.');
      }
      setBudgetModalOpen(false);
      setEditingBudget(null);
      triggerRefresh();
    } catch (err) {
      pushToast(
        'error',
        err instanceof ApiError ? err.message : 'Failed to save budget.'
      );
    } finally {
      setIsSubmittingBudget(false);
    }
  };

  const handleConfirmDeleteBudget = async () => {
    if (!deletingBudget) return;
    setIsDeleting(true);
    try {
      await financeApi.deleteBudget(deletingBudget.id);
      pushToast(
        'success',
        `Removed ${deletingBudget.category_name} budget for ${deletingBudget.month}.`
      );
      setDeletingBudget(null);
      triggerRefresh();
    } catch (err) {
      pushToast(
        'error',
        err instanceof ApiError ? err.message : 'Failed to delete budget.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const renderActiveView = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <DashboardView
            summary={dashboardSummary}
            isLoading={isDashboardLoading}
            error={dashboardError}
            selectedMonth={selectedMonth}
            onRetry={triggerRefresh}
            onNavigate={setActiveSection}
            onEditTransaction={openEditTransactionModal}
            onRequestDeleteTransaction={setDeletingTx}
          />
        );
      case 'transactions':
        return (
          <TransactionsView
            categories={categories}
            refreshKey={refreshKey}
            onOpenNewModal={openNewTransactionModal}
            onEditTransaction={openEditTransactionModal}
            onRequestDeleteTransaction={setDeletingTx}
          />
        );
      case 'budgets':
        return (
          <BudgetsView
            selectedMonth={selectedMonth}
            refreshKey={refreshKey}
            onCreateBudget={openNewBudgetModal}
            onEditBudget={openEditBudgetModal}
            onRequestDeleteBudget={setDeletingBudget}
          />
        );
      case 'reports':
        return <ReportsView refreshKey={refreshKey} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100/70 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          selectedMonth={selectedMonth}
          onChangeMonth={(month) => {
            setIsDashboardLoading(true);
            setSelectedMonth(month);
          }}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onAddTransaction={() => openNewTransactionModal('expense')}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {renderActiveView()}
        </main>
      </div>

      {txModalOpen && (
        <TransactionModal
          key={editingTx ? `edit-${editingTx.id}` : `new-${defaultTxType}`}
          categories={categories}
          initialTransaction={editingTx}
          defaultType={defaultTxType}
          isSubmitting={isSubmittingTx}
          onClose={() => {
            setTxModalOpen(false);
            setEditingTx(null);
          }}
          onSubmit={handleSaveTransaction}
        />
      )}

      {budgetModalOpen && (
        <BudgetModal
          key={editingBudget ? `edit-b-${editingBudget.id}` : `new-b-${selectedMonth}`}
          categories={categories}
          defaultMonth={selectedMonth}
          initialBudget={editingBudget}
          isSubmitting={isSubmittingBudget}
          onClose={() => {
            setBudgetModalOpen(false);
            setEditingBudget(null);
          }}
          onSubmit={handleSaveBudget}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingTx)}
        title="Delete Transaction"
        description={
          deletingTx
            ? `Are you sure you want to permanently remove "${deletingTx.title}"? This will immediately recalculate your balances and budget usage.`
            : ''
        }
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDeleteTransaction()}
        onCancel={() => setDeletingTx(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingBudget)}
        title="Delete Budget"
        description={
          deletingBudget
            ? `Remove the ${deletingBudget.category_name} budget limit for ${deletingBudget.month}? Existing transactions will not be deleted.`
            : ''
        }
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDeleteBudget()}
        onCancel={() => setDeletingBudget(null)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
