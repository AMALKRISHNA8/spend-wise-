from datetime import date
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import ReportsOut
from app.services.finance import build_reports

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("", response_model=ReportsOut)
def get_reports(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    today = date.today()
    resolved_end = end_date or today
    resolved_start = start_date or date(resolved_end.year, 1, 1)
    return build_reports(db, start_date=resolved_start, end_date=resolved_end)
