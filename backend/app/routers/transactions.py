from datetime import date
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Transaction
from app.schemas import (
    TransactionCreate,
    TransactionListResponse,
    TransactionOut,
    TransactionType,
    TransactionUpdate,
    TypedTransactionCreate,
)
from app.services.finance import (
    query_transactions,
    serialize_transaction,
    validate_category_for_type,
)

router = APIRouter(prefix="/api", tags=["Transactions"])


def _create_transaction_record(db: Session, payload: TransactionCreate) -> TransactionOut:
    validate_category_for_type(db, payload.category_id, payload.type)
    tx = Transaction(
        title=payload.title,
        amount=payload.amount,
        type=payload.type,
        category_id=payload.category_id,
        date=payload.date,
        payment_method=payload.payment_method,
        description=payload.description,
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    loaded = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.id == tx.id)
        .one()
    )
    return serialize_transaction(loaded)


@router.get("/transactions", response_model=TransactionListResponse)
def list_transactions(
    search: str | None = Query(default=None),
    type: TransactionType | None = Query(default=None),
    category_id: int | None = Query(default=None, gt=0),
    category: str | None = Query(default=None),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    sort_by: Literal["date", "amount", "title", "category"] = Query(default="date"),
    sort_order: Literal["asc", "desc"] = Query(default="desc"),
    limit: int | None = Query(default=None, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_date cannot be after end_date.",
        )
    return query_transactions(
        db,
        search=search,
        tx_type=type,
        category_id=category_id,
        category_name=category,
        start_date=start_date,
        end_date=end_date,
        sort_by=sort_by,
        sort_order=sort_order,
        limit=limit,
        offset=offset,
    )


@router.post("/transactions", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    return _create_transaction_record(db, payload)


@router.get("/transactions/{transaction_id}", response_model=TransactionOut)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    tx = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.id == transaction_id)
        .first()
    )
    if not tx:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Transaction {transaction_id} not found.",
        )
    return serialize_transaction(tx)


@router.put("/transactions/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    payload: TransactionUpdate,
    db: Session = Depends(get_db),
):
    tx = db.get(Transaction, transaction_id)
    if not tx:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Transaction {transaction_id} not found.",
        )

    updates = payload.model_dump(exclude_unset=True)
    target_type = updates.get("type", tx.type)
    target_category_id = updates.get("category_id", tx.category_id)
    validate_category_for_type(db, target_category_id, target_type)

    if "title" in updates and updates["title"] is not None:
        cleaned_title = updates["title"].strip()
        if not cleaned_title:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Title cannot be empty.",
            )
        tx.title = cleaned_title

    if "payment_method" in updates and updates["payment_method"] is not None:
        cleaned_method = updates["payment_method"].strip()
        if not cleaned_method:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment method cannot be empty.",
            )
        tx.payment_method = cleaned_method

    if "amount" in updates and updates["amount"] is not None:
        tx.amount = round(float(updates["amount"]), 2)
    if "type" in updates and updates["type"] is not None:
        tx.type = updates["type"]
    if "category_id" in updates and updates["category_id"] is not None:
        tx.category_id = updates["category_id"]
    if "date" in updates and updates["date"] is not None:
        tx.date = updates["date"]
    if "description" in updates:
        desc = updates["description"]
        tx.description = desc.strip() or None if desc is not None else None

    db.commit()
    db.refresh(tx)
    loaded = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.id == tx.id)
        .one()
    )
    return serialize_transaction(loaded)


@router.delete("/transactions/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    tx = db.get(Transaction, transaction_id)
    if not tx:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Transaction {transaction_id} not found.",
        )
    db.delete(tx)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/income", response_model=TransactionListResponse, tags=["Income"])
def list_income(
    search: str | None = Query(default=None),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return query_transactions(
        db, search=search, tx_type="income", start_date=start_date, end_date=end_date
    )


@router.post("/income", response_model=TransactionOut, status_code=status.HTTP_201_CREATED, tags=["Income"])
def create_income(payload: TypedTransactionCreate, db: Session = Depends(get_db)):
    return _create_transaction_record(
        db,
        TransactionCreate(type="income", **payload.model_dump()),
    )


@router.get("/expenses", response_model=TransactionListResponse, tags=["Expenses"])
def list_expenses(
    search: str | None = Query(default=None),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    return query_transactions(
        db, search=search, tx_type="expense", start_date=start_date, end_date=end_date
    )


@router.post("/expenses", response_model=TransactionOut, status_code=status.HTTP_201_CREATED, tags=["Expenses"])
def create_expense(payload: TypedTransactionCreate, db: Session = Depends(get_db)):
    return _create_transaction_record(
        db,
        TransactionCreate(type="expense", **payload.model_dump()),
    )
