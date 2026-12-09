from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Budget
from app.schemas import BudgetCreate, BudgetOut, BudgetUpdate
from app.services.finance import build_budget_out, parse_month_bounds, validate_category_for_type

router = APIRouter(prefix="/api/budgets", tags=["Budgets"])


@router.get("", response_model=list[BudgetOut])
def list_budgets(
    month: str = Query(default=date.today().strftime("%Y-%m"), pattern=r"^\d{4}-(0[1-9]|1[0-2])$"),
    db: Session = Depends(get_db),
):
    parse_month_bounds(month)
    budgets = (
        db.query(Budget)
        .options(joinedload(Budget.category))
        .filter(Budget.month == month)
        .order_by(Budget.amount_limit.desc())
        .all()
    )
    return [build_budget_out(db, b) for b in budgets]


@router.post("", response_model=BudgetOut, status_code=status.HTTP_201_CREATED)
def create_budget(payload: BudgetCreate, db: Session = Depends(get_db)):
    validate_category_for_type(db, payload.category_id, "expense")
    existing = (
        db.query(Budget)
        .filter(Budget.category_id == payload.category_id, Budget.month == payload.month)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A budget for this category and month already exists.",
        )

    budget = Budget(
        category_id=payload.category_id,
        month=payload.month,
        amount_limit=payload.amount_limit,
    )
    db.add(budget)
    db.commit()
    db.refresh(budget)
    loaded = (
        db.query(Budget)
        .options(joinedload(Budget.category))
        .filter(Budget.id == budget.id)
        .one()
    )
    return build_budget_out(db, loaded)


@router.put("/{budget_id}", response_model=BudgetOut)
def update_budget(
    budget_id: int,
    payload: BudgetUpdate,
    db: Session = Depends(get_db),
):
    budget = db.get(Budget, budget_id)
    if not budget:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Budget {budget_id} not found.",
        )

    updates = payload.model_dump(exclude_unset=True)
    target_category_id = updates.get("category_id", budget.category_id)
    target_month = updates.get("month", budget.month)
    validate_category_for_type(db, target_category_id, "expense")

    conflict = (
        db.query(Budget)
        .filter(
            Budget.category_id == target_category_id,
            Budget.month == target_month,
            Budget.id != budget_id,
        )
        .first()
    )
    if conflict:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Another budget already exists for that category and month.",
        )

    budget.category_id = target_category_id
    budget.month = target_month
    if "amount_limit" in updates and updates["amount_limit"] is not None:
        budget.amount_limit = round(float(updates["amount_limit"]), 2)

    db.commit()
    db.refresh(budget)
    loaded = (
        db.query(Budget)
        .options(joinedload(Budget.category))
        .filter(Budget.id == budget.id)
        .one()
    )
    return build_budget_out(db, loaded)


@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(budget_id: int, db: Session = Depends(get_db)):
    budget = db.get(Budget, budget_id)
    if not budget:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Budget {budget_id} not found.",
        )
    db.delete(budget)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
