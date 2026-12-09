from calendar import monthrange
from collections import defaultdict
from datetime import date, datetime
from fastapi import HTTPException, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from app.models import Budget, Category, Transaction
from app.schemas import (
    BudgetAlertStatus,
    BudgetOut,
    CategoryBreakdownItem,
    DashboardSummaryOut,
    MonthlyTrendPoint,
    ReportsOut,
    TransactionOut,
)


def parse_month_bounds(month_str: str) -> tuple[date, date]:
    try:
        year_s, month_s = month_str.split("-")
        year = int(year_s)
        month = int(month_s)
        last_day = monthrange(year, month)[1]
        return date(year, month, 1), date(year, month, last_day)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid month format. Expected YYYY-MM.",
        ) from exc


def shift_month(month_str: str, offset: int) -> str:
    year_s, month_s = month_str.split("-")
    year = int(year_s)
    month = int(month_s) - 1 + offset
    new_year = year + month // 12
    new_month = (month % 12) + 1
    return f"{new_year:04d}-{new_month:02d}"


def format_month_label(month_str: str) -> str:
    dt = datetime.strptime(month_str, "%Y-%m")
    return dt.strftime("%b '%y")


def serialize_transaction(tx: Transaction) -> TransactionOut:
    return TransactionOut(
        id=tx.id,
        title=tx.title,
        amount=round(float(tx.amount), 2),
        type=tx.type,  # type: ignore[arg-type]
        category_id=tx.category_id,
        category_name=tx.category.name,
        category_color=tx.category.color,
        date=tx.date,
        payment_method=tx.payment_method,
        description=tx.description,
        created_at=tx.created_at,
        updated_at=tx.updated_at,
    )


def validate_category_for_type(db: Session, category_id: int, tx_type: str) -> Category:
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Category {category_id} not found.",
        )
    if category.type != tx_type:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Category '{category.name}' is for {category.type} transactions, not {tx_type}.",
        )
    return category


def build_budget_out(db: Session, budget: Budget) -> BudgetOut:
    start_date, end_date = parse_month_bounds(budget.month)
    spent_raw = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(
            Transaction.type == "expense",
            Transaction.category_id == budget.category_id,
            Transaction.date >= start_date,
            Transaction.date <= end_date,
        )
        .scalar()
    )
    spent = round(float(spent_raw or 0.0), 2)
    limit_val = round(float(budget.amount_limit), 2)
    remaining = round(limit_val - spent, 2)
    percentage = round((spent / limit_val) * 100, 1) if limit_val > 0 else 0.0

    alert_status: BudgetAlertStatus = "ok"
    if percentage > 100:
        alert_status = "exceeded"
    elif percentage >= 80:
        alert_status = "warning"

    return BudgetOut(
        id=budget.id,
        category_id=budget.category_id,
        category_name=budget.category.name,
        category_color=budget.category.color,
        month=budget.month,
        amount_limit=limit_val,
        spent=spent,
        remaining=remaining,
        percentage_consumed=percentage,
        status=alert_status,
    )


def compute_category_breakdown(
    db: Session,
    tx_type: str,
    start_date: date | None = None,
    end_date: date | None = None,
) -> list[CategoryBreakdownItem]:
    query = (
        db.query(
            Category.id,
            Category.name,
            Category.color,
            func.coalesce(func.sum(Transaction.amount), 0.0).label("total"),
        )
        .join(Transaction, Transaction.category_id == Category.id)
        .filter(Transaction.type == tx_type)
    )

    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)

    rows = (
        query.group_by(Category.id, Category.name, Category.color)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    grand_total = sum(float(row.total) for row in rows)
    items: list[CategoryBreakdownItem] = []
    for row in rows:
        amount = round(float(row.total), 2)
        pct = round((amount / grand_total) * 100, 1) if grand_total > 0 else 0.0
        items.append(
            CategoryBreakdownItem(
                category_id=row.id,
                category_name=row.name,
                color=row.color,
                amount=amount,
                percentage=pct,
            )
        )
    return items


def compute_monthly_trend(
    db: Session, end_month: str, months_count: int = 12
) -> list[MonthlyTrendPoint]:
    month_keys = [shift_month(end_month, -i) for i in range(months_count - 1, -1, -1)]
    range_start, _ = parse_month_bounds(month_keys[0])
    _, range_end = parse_month_bounds(month_keys[-1])

    transactions = (
        db.query(Transaction.date, Transaction.type, Transaction.amount)
        .filter(Transaction.date >= range_start, Transaction.date <= range_end)
        .all()
    )

    buckets: dict[str, dict[str, float]] = {
        key: {"income": 0.0, "expenses": 0.0} for key in month_keys
    }
    for tx_date, tx_type, amount in transactions:
        key = tx_date.strftime("%Y-%m")
        if key in buckets:
            if tx_type == "income":
                buckets[key]["income"] += float(amount)
            else:
                buckets[key]["expenses"] += float(amount)

    trend: list[MonthlyTrendPoint] = []
    for key in month_keys:
        inc = round(buckets[key]["income"], 2)
        exp = round(buckets[key]["expenses"], 2)
        trend.append(
            MonthlyTrendPoint(
                month=key,
                label=format_month_label(key),
                income=inc,
                expenses=exp,
                savings=round(inc - exp, 2),
            )
        )
    return trend


def compute_percent_change(current: float, previous: float) -> float | None:
    if previous <= 0:
        return None
    return round(((current - previous) / previous) * 100, 1)


def build_dashboard_summary(db: Session, selected_month: str) -> DashboardSummaryOut:
    month_start, month_end = parse_month_bounds(selected_month)
    prev_month = shift_month(selected_month, -1)
    prev_start, prev_end = parse_month_bounds(prev_month)

    total_income = float(
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(Transaction.type == "income")
        .scalar()
        or 0.0
    )
    total_expenses = float(
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(Transaction.type == "expense")
        .scalar()
        or 0.0
    )

    monthly_income = float(
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(
            Transaction.type == "income",
            Transaction.date >= month_start,
            Transaction.date <= month_end,
        )
        .scalar()
        or 0.0
    )
    monthly_spending = float(
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(
            Transaction.type == "expense",
            Transaction.date >= month_start,
            Transaction.date <= month_end,
        )
        .scalar()
        or 0.0
    )

    prev_income = float(
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(
            Transaction.type == "income",
            Transaction.date >= prev_start,
            Transaction.date <= prev_end,
        )
        .scalar()
        or 0.0
    )
    prev_spending = float(
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(
            Transaction.type == "expense",
            Transaction.date >= prev_start,
            Transaction.date <= prev_end,
        )
        .scalar()
        or 0.0
    )

    monthly_savings = round(monthly_income - monthly_spending, 2)
    savings_rate = (
        round((monthly_savings / monthly_income) * 100, 1) if monthly_income > 0 else 0.0
    )

    recent_rows = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .order_by(Transaction.date.desc(), Transaction.id.desc())
        .limit(6)
        .all()
    )

    budgets = (
        db.query(Budget)
        .options(joinedload(Budget.category))
        .filter(Budget.month == selected_month)
        .order_by(Budget.amount_limit.desc())
        .all()
    )

    return DashboardSummaryOut(
        selected_month=selected_month,
        total_balance=round(total_income - total_expenses, 2),
        total_income=round(total_income, 2),
        total_expenses=round(total_expenses, 2),
        monthly_income=round(monthly_income, 2),
        monthly_spending=round(monthly_spending, 2),
        monthly_savings=monthly_savings,
        savings_rate=savings_rate,
        income_change_percent=compute_percent_change(monthly_income, prev_income),
        spending_change_percent=compute_percent_change(monthly_spending, prev_spending),
        recent_transactions=[serialize_transaction(tx) for tx in recent_rows],
        expense_breakdown=compute_category_breakdown(
            db, "expense", start_date=month_start, end_date=month_end
        ),
        monthly_trend=compute_monthly_trend(db, selected_month, months_count=12),
        budget_overview=[build_budget_out(db, b) for b in budgets],
    )


def build_reports(db: Session, start_date: date, end_date: date) -> ReportsOut:
    if start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_date cannot be after end_date.",
        )

    txs = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.date >= start_date, Transaction.date <= end_date)
        .all()
    )

    total_income = round(sum(float(t.amount) for t in txs if t.type == "income"), 2)
    total_expenses = round(sum(float(t.amount) for t in txs if t.type == "expense"), 2)
    net_savings = round(total_income - total_expenses, 2)
    savings_rate = round((net_savings / total_income) * 100, 1) if total_income > 0 else 0.0

    # Generate ordered monthly buckets across the selected date range
    buckets: dict[str, dict[str, float]] = defaultdict(lambda: {"income": 0.0, "expenses": 0.0})
    cursor_month = start_date.strftime("%Y-%m")
    end_month = end_date.strftime("%Y-%m")
    ordered_months: list[str] = []
    while cursor_month <= end_month:
        ordered_months.append(cursor_month)
        _ = buckets[cursor_month]
        cursor_month = shift_month(cursor_month, 1)

    for tx in txs:
        key = tx.date.strftime("%Y-%m")
        if tx.type == "income":
            buckets[key]["income"] += float(tx.amount)
        else:
            buckets[key]["expenses"] += float(tx.amount)

    monthly_comparison = [
        MonthlyTrendPoint(
            month=m,
            label=format_month_label(m),
            income=round(buckets[m]["income"], 2),
            expenses=round(buckets[m]["expenses"], 2),
            savings=round(buckets[m]["income"] - buckets[m]["expenses"], 2),
        )
        for m in ordered_months
    ]

    expense_txs = sorted(
        (t for t in txs if t.type == "expense"),
        key=lambda t: float(t.amount),
        reverse=True,
    )[:5]

    return ReportsOut(
        start_date=start_date,
        end_date=end_date,
        total_income=total_income,
        total_expenses=total_expenses,
        net_savings=net_savings,
        savings_rate=savings_rate,
        transaction_count=len(txs),
        monthly_comparison=monthly_comparison,
        category_breakdown=compute_category_breakdown(
            db, "expense", start_date=start_date, end_date=end_date
        ),
        income_breakdown=compute_category_breakdown(
            db, "income", start_date=start_date, end_date=end_date
        ),
        top_expenses=[serialize_transaction(t) for t in expense_txs],
    )


def query_transactions(
    db: Session,
    *,
    search: str | None = None,
    tx_type: str | None = None,
    category_id: int | None = None,
    category_name: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    sort_by: str = "date",
    sort_order: str = "desc",
    limit: int | None = None,
    offset: int = 0,
):
    query = db.query(Transaction).join(Category).options(joinedload(Transaction.category))

    if tx_type:
        query = query.filter(Transaction.type == tx_type)
    if category_id:
        query = query.filter(Transaction.category_id == category_id)
    if category_name:
        query = query.filter(func.lower(Category.name) == category_name.strip().lower())
    if start_date:
        query = query.filter(Transaction.date >= start_date)
    if end_date:
        query = query.filter(Transaction.date <= end_date)
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Transaction.title.ilike(pattern),
                Transaction.description.ilike(pattern),
                Transaction.payment_method.ilike(pattern),
                Category.name.ilike(pattern),
            )
        )

    rows_for_totals = query.all()
    total_count = len(rows_for_totals)
    total_income = round(
        sum(float(t.amount) for t in rows_for_totals if t.type == "income"), 2
    )
    total_expenses = round(
        sum(float(t.amount) for t in rows_for_totals if t.type == "expense"), 2
    )

    sort_column_map = {
        "date": Transaction.date,
        "amount": Transaction.amount,
        "title": Transaction.title,
        "category": Category.name,
    }
    sort_col = sort_column_map.get(sort_by, Transaction.date)
    if sort_order == "asc":
        query = query.order_by(sort_col.asc(), Transaction.id.asc())
    else:
        query = query.order_by(sort_col.desc(), Transaction.id.desc())

    if offset > 0:
        query = query.offset(offset)
    if limit is not None:
        query = query.limit(limit)

    items = [serialize_transaction(tx) for tx in query.all()]
    return {
        "items": items,
        "total": total_count,
        "total_income": total_income,
        "total_expenses": total_expenses,
    }
