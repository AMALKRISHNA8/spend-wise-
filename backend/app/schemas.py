import datetime as dt
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator

TransactionType = Literal["income", "expense"]
BudgetAlertStatus = Literal["ok", "warning", "exceeded"]


class CategoryOut(BaseModel):
    id: int
    name: str
    type: TransactionType
    color: str

    model_config = ConfigDict(from_attributes=True)


class TransactionBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    amount: float = Field(..., gt=0, description="Amount must be greater than zero")
    type: TransactionType
    category_id: int = Field(..., gt=0)
    date: dt.date
    payment_method: str = Field(..., min_length=1, max_length=60)
    description: str | None = Field(default=None, max_length=500)

    @field_validator("title", "payment_method")
    @classmethod
    def strip_required_strings(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace")
        return cleaned

    @field_validator("description")
    @classmethod
    def clean_description(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("amount")
    @classmethod
    def round_amount(cls, value: float) -> float:
        rounded = round(float(value), 2)
        if rounded <= 0:
            raise ValueError("Amount must be greater than zero")
        return rounded


class TransactionCreate(TransactionBase):
    pass


class TypedTransactionCreate(BaseModel):
    """Used by dedicated /api/income and /api/expenses endpoints where type is implied."""
    title: str = Field(..., min_length=1, max_length=120)
    amount: float = Field(..., gt=0)
    category_id: int = Field(..., gt=0)
    date: dt.date
    payment_method: str = Field(..., min_length=1, max_length=60)
    description: str | None = Field(default=None, max_length=500)

    @field_validator("title", "payment_method")
    @classmethod
    def strip_required_strings(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace")
        return cleaned


class TransactionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    amount: float | None = Field(default=None, gt=0)
    type: TransactionType | None = None
    category_id: int | None = Field(default=None, gt=0)
    date: dt.date | None = None
    payment_method: str | None = Field(default=None, min_length=1, max_length=60)
    description: str | None = Field(default=None, max_length=500)


class TransactionOut(BaseModel):
    id: int
    title: str
    amount: float
    type: TransactionType
    category_id: int
    category_name: str
    category_color: str
    date: dt.date
    payment_method: str
    description: str | None
    created_at: dt.datetime
    updated_at: dt.datetime


class TransactionListResponse(BaseModel):
    items: list[TransactionOut]
    total: int
    total_income: float
    total_expenses: float


class BudgetBase(BaseModel):
    category_id: int = Field(..., gt=0)
    month: str = Field(..., pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
    amount_limit: float = Field(..., gt=0)

    @field_validator("amount_limit")
    @classmethod
    def round_limit(cls, value: float) -> float:
        rounded = round(float(value), 2)
        if rounded <= 0:
            raise ValueError("Budget limit must be greater than zero")
        return rounded


class BudgetCreate(BudgetBase):
    pass


class BudgetUpdate(BaseModel):
    category_id: int | None = Field(default=None, gt=0)
    month: str | None = Field(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
    amount_limit: float | None = Field(default=None, gt=0)


class BudgetOut(BaseModel):
    id: int
    category_id: int
    category_name: str
    category_color: str
    month: str
    amount_limit: float
    spent: float
    remaining: float
    percentage_consumed: float
    status: BudgetAlertStatus


class CategoryBreakdownItem(BaseModel):
    category_id: int
    category_name: str
    color: str
    amount: float
    percentage: float


class MonthlyTrendPoint(BaseModel):
    month: str
    label: str
    income: float
    expenses: float
    savings: float


class DashboardSummaryOut(BaseModel):
    selected_month: str
    total_balance: float
    total_income: float
    total_expenses: float
    monthly_income: float
    monthly_spending: float
    monthly_savings: float
    savings_rate: float
    income_change_percent: float | None
    spending_change_percent: float | None
    recent_transactions: list[TransactionOut]
    expense_breakdown: list[CategoryBreakdownItem]
    monthly_trend: list[MonthlyTrendPoint]
    budget_overview: list[BudgetOut]


class ReportsOut(BaseModel):
    start_date: dt.date
    end_date: dt.date
    total_income: float
    total_expenses: float
    net_savings: float
    savings_rate: float
    transaction_count: int
    monthly_comparison: list[MonthlyTrendPoint]
    category_breakdown: list[CategoryBreakdownItem]
    income_breakdown: list[CategoryBreakdownItem]
    top_expenses: list[TransactionOut]
