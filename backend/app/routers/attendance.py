from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import List, Optional
from datetime import date, datetime, timedelta
from ..database import get_db
from ..auth import get_current_user, require_tl_or_admin
from ..schemas import CheckInRequest, CheckOutRequest, AttendanceResponse, AttendanceWithUser
from .. import models

router = APIRouter(prefix="/attendance", tags=["attendance"])

WORK_START = 9  # 9 AM
LATE_THRESHOLD_MINS = 15


@router.post("/check-in", response_model=AttendanceResponse)
def check_in(request: CheckInRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    today = date.today()
    existing = db.query(models.Attendance).filter(
        models.Attendance.user_id == current_user.id,
        models.Attendance.date == today
    ).first()
    if existing and existing.check_in:
        raise HTTPException(status_code=400, detail="Already checked in today")

    now = datetime.utcnow()
    is_late = now.hour > WORK_START or (now.hour == WORK_START and now.minute > LATE_THRESHOLD_MINS)

    if existing:
        existing.check_in = now
        existing.is_late = is_late
        existing.status = models.AttendanceStatus.late if is_late else models.AttendanceStatus.present
        if request.notes:
            existing.notes = request.notes
        db.commit()
        db.refresh(existing)
        return existing

    attendance = models.Attendance(
        user_id=current_user.id,
        date=today,
        check_in=now,
        is_late=is_late,
        status=models.AttendanceStatus.late if is_late else models.AttendanceStatus.present,
        notes=request.notes
    )
    db.add(attendance)
    db.commit()
    db.refresh(attendance)
    return attendance


@router.post("/check-out", response_model=AttendanceResponse)
def check_out(request: CheckOutRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    today = date.today()
    attendance = db.query(models.Attendance).filter(
        models.Attendance.user_id == current_user.id,
        models.Attendance.date == today
    ).first()
    if not attendance or not attendance.check_in:
        raise HTTPException(status_code=400, detail="No check-in found for today")
    if attendance.check_out:
        raise HTTPException(status_code=400, detail="Already checked out today")

    now = datetime.utcnow()
    attendance.check_out = now
    hours = (now - attendance.check_in).total_seconds() / 3600
    attendance.working_hours = round(hours, 2)
    attendance.overtime_hours = max(0, round(hours - 9, 2))

    if hours < 4:
        attendance.status = models.AttendanceStatus.half_day
    elif attendance.is_late:
        attendance.status = models.AttendanceStatus.late
    else:
        attendance.status = models.AttendanceStatus.present

    if request.notes:
        attendance.notes = (attendance.notes or "") + " | " + request.notes

    db.commit()
    db.refresh(attendance)
    return attendance


@router.get("/today")
def get_today_attendance(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    today = date.today()
    attendance = db.query(models.Attendance).filter(
        models.Attendance.user_id == current_user.id,
        models.Attendance.date == today
    ).first()
    return attendance


@router.get("/history", response_model=List[AttendanceResponse])
def get_attendance_history(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    user_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    target_user_id = current_user.id
    if user_id and current_user.role in [models.UserRole.admin, models.UserRole.tl]:
        target_user_id = user_id

    query = db.query(models.Attendance).filter(models.Attendance.user_id == target_user_id)
    if start_date:
        query = query.filter(models.Attendance.date >= start_date)
    if end_date:
        query = query.filter(models.Attendance.date <= end_date)
    return query.order_by(models.Attendance.date.desc()).all()


@router.get("/team", response_model=List[AttendanceWithUser])
def get_team_attendance(
    target_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_tl_or_admin)
):
    target_date = target_date or date.today()
    if current_user.role == models.UserRole.tl:
        team_ids = [u.id for u in current_user.team_members]
    else:
        team_ids = [u.id for u in db.query(models.User).filter(models.User.is_active == True).all()]

    records = db.query(models.Attendance).filter(
        models.Attendance.user_id.in_(team_ids),
        models.Attendance.date == target_date
    ).all()
    return records


@router.get("/monthly-summary")
def get_monthly_summary(
    year: int,
    month: int,
    user_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    target_id = current_user.id
    if user_id and current_user.role in [models.UserRole.admin, models.UserRole.tl]:
        target_id = user_id

    from calendar import monthrange
    _, days_in_month = monthrange(year, month)
    start = date(year, month, 1)
    end = date(year, month, days_in_month)

    records = db.query(models.Attendance).filter(
        models.Attendance.user_id == target_id,
        models.Attendance.date >= start,
        models.Attendance.date <= end
    ).all()

    present = sum(1 for r in records if r.status in [models.AttendanceStatus.present, models.AttendanceStatus.late])
    late = sum(1 for r in records if r.status == models.AttendanceStatus.late)
    half_day = sum(1 for r in records if r.status == models.AttendanceStatus.half_day)
    total_hours = sum(r.working_hours for r in records)
    overtime = sum(r.overtime_hours for r in records)

    working_days = days_in_month - 8  # rough estimate, subtract weekends
    percentage = round((present / working_days * 100) if working_days > 0 else 0, 1)

    return {
        "year": year, "month": month,
        "present": present, "late": late, "half_day": half_day,
        "absent": max(0, working_days - present),
        "total_working_hours": round(total_hours, 2),
        "overtime_hours": round(overtime, 2),
        "attendance_percentage": percentage
    }
