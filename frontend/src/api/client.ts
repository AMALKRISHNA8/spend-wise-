import type {
  Budget,
  BudgetPayload,
  Category,
  DashboardSummary,
  ReportsData,
  Transaction,
  TransactionFilters,
  TransactionListResponse,
  TransactionPayload,
} from '../types/finance';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:8000/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      (data && typeof data.detail === 'string' && data.detail) ||
      (Array.isArray(data?.detail) && data.detail[0]?.msg) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(detail, response.status);
  }

  return data as T;
}

export const financeApi = {
  getCategories(): Promise<Category[]> {
    return request<Category[]>('/categories');
  },

  getDashboardSummary(month: string): Promise<DashboardSummary> {
    return request<DashboardSummary>(
      `/dashboard/summary?month=${encodeURIComponent(month)}`
    );
  },

  getTransactions(filters: TransactionFilters = {}): Promise<TransactionListResponse> {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.type) params.set('type', filters.type);
    if (filters.category_id) params.set('category_id', String(filters.category_id));
    if (filters.start_date) params.set('start_date', filters.start_date);
    if (filters.end_date) params.set('end_date', filters.end_date);
    if (filters.sort_by) params.set('sort_by', filters.sort_by);
    if (filters.sort_order) params.set('sort_order', filters.sort_order);

    const qs = params.toString();
    return request<TransactionListResponse>(`/transactions${qs ? `?${qs}` : ''}`);
  },

  createTransaction(payload: TransactionPayload): Promise<Transaction> {
    return request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateTransaction(
    id: number,
    payload: Partial<TransactionPayload>
  ): Promise<Transaction> {
    return request<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteTransaction(id: number): Promise<void> {
    return request<void>(`/transactions/${id}`, {
      method: 'DELETE',
    });
  },

  getBudgets(month: string): Promise<Budget[]> {
    return request<Budget[]>(`/budgets?month=${encodeURIComponent(month)}`);
  },

  createBudget(payload: BudgetPayload): Promise<Budget> {
    return request<Budget>('/budgets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateBudget(id: number, payload: Partial<BudgetPayload>): Promise<Budget> {
    return request<Budget>(`/budgets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteBudget(id: number): Promise<void> {
    return request<void>(`/budgets/${id}`, {
      method: 'DELETE',
    });
  },

  getReports(startDate: string, endDate: string): Promise<ReportsData> {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
    });
    return request<ReportsData>(`/reports?${params.toString()}`);
  },
};
