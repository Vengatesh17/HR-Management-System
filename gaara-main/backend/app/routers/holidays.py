from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from ..database import get_db
from ..auth import require_admin, get_current_user
from ..schemas import HolidayCreate, HolidayResponse
from .. import models

router = APIRouter(prefix="/holidays", tags=["holidays"])


@router.get("/", response_model=List[HolidayResponse])
def list_holidays(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.Holiday)
    if year:
        query = query.filter(models.Holiday.date >= date(year, 1, 1), models.Holiday.date <= date(year, 12, 31))
    return query.order_by(models.Holiday.date).all()


@router.get("/upcoming", response_model=List[HolidayResponse])
def upcoming_holidays(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    today = date.today()
    return db.query(models.Holiday).filter(models.Holiday.date >= today).order_by(models.Holiday.date).limit(5).all()


@router.post("/", response_model=HolidayResponse)
def create_holiday(holiday: HolidayCreate, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    h = models.Holiday(**holiday.model_dump())
    db.add(h)
    db.commit()
    db.refresh(h)
    return h


@router.put("/{holiday_id}", response_model=HolidayResponse)
def update_holiday(holiday_id: int, holiday: HolidayCreate, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    h = db.query(models.Holiday).filter(models.Holiday.id == holiday_id).first()
    if not h:
        raise HTTPException(status_code=404, detail="Holiday not found")
    for k, v in holiday.model_dump().items():
        setattr(h, k, v)
    db.commit()
    db.refresh(h)
    return h


@router.delete("/{holiday_id}")
def delete_holiday(holiday_id: int, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    h = db.query(models.Holiday).filter(models.Holiday.id == holiday_id).first()
    if not h:
        raise HTTPException(status_code=404, detail="Holiday not found")
    db.delete(h)
    db.commit()
    return {"message": "Holiday deleted"}
