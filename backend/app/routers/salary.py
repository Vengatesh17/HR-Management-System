from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from ..database import get_db
from ..auth import get_current_user, require_admin
from ..schemas import SalaryIncrementCreate, SalaryIncrementResponse
from .. import models

router = APIRouter(prefix="/salary", tags=["salary"])


@router.get("/increments", response_model=List[SalaryIncrementResponse])
def list_increments(
    user_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.SalaryIncrement)
    if current_user.role == models.UserRole.employee:
        query = query.filter(models.SalaryIncrement.user_id == current_user.id)
    elif user_id:
        query = query.filter(models.SalaryIncrement.user_id == user_id)
    return query.order_by(models.SalaryIncrement.created_at.desc()).all()


@router.post("/increment", response_model=SalaryIncrementResponse)
def create_increment(data: SalaryIncrementCreate, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    user = db.query(models.User).filter(models.User.id == data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    prev_salary = user.salary or 0.0
    increment_amount = data.new_salary - prev_salary
    increment_pct = round((increment_amount / prev_salary * 100) if prev_salary > 0 else 0, 2)

    record = models.SalaryIncrement(
        user_id=data.user_id,
        previous_salary=prev_salary,
        new_salary=data.new_salary,
        increment_amount=increment_amount,
        increment_percentage=increment_pct,
        effective_date=data.effective_date,
        reason=data.reason,
        approved_by=admin.id
    )
    db.add(record)
    user.salary = data.new_salary

    notif = models.Notification(
        user_id=user.id,
        title="Salary Increment",
        message=f"Your salary has been updated. New salary: ₹{data.new_salary:,.0f} (increment: {increment_pct}%)",
        type=models.NotificationType.general
    )
    db.add(notif)
    db.add(models.AuditLog(user_id=admin.id, action="salary_increment", details=f"Increment for {user.email}: {prev_salary} → {data.new_salary}"))
    db.commit()
    db.refresh(record)
    return record


@router.get("/summary")
def salary_summary(db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    users = db.query(models.User).filter(models.User.is_active == True, models.User.role == models.UserRole.employee).all()
    total_payroll = sum(u.salary or 0 for u in users)
    avg_salary = total_payroll / len(users) if users else 0
    return {
        "total_employees": len(users),
        "total_payroll": total_payroll,
        "average_salary": round(avg_salary, 2),
        "min_salary": min((u.salary or 0 for u in users), default=0),
        "max_salary": max((u.salary or 0 for u in users), default=0)
    }
