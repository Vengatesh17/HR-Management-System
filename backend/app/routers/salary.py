from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, datetime
from ..database import get_db
from ..auth import get_current_user, require_admin, require_tl_or_admin
from ..schemas import (
    SalaryIncrementCreate,
    SalaryIncrementRecommendRequest,
    SalaryIncrementReviewRequest,
    SalaryIncrementResponse,
    PayslipResponse
)
from .. import models

router = APIRouter(prefix="/salary", tags=["salary"])


@router.get("/increments", response_model=List[SalaryIncrementResponse])
def list_increments(
    user_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.SalaryIncrement)
    if current_user.role == models.UserRole.employee:
        query = query.filter(models.SalaryIncrement.user_id == current_user.id, models.SalaryIncrement.status == "approved")
    elif current_user.role == models.UserRole.tl:
        team_ids = [u.id for u in current_user.team_members]
        query = query.filter(models.SalaryIncrement.user_id.in_(team_ids))
    elif user_id:
        query = query.filter(models.SalaryIncrement.user_id == user_id)
        
    if status:
        query = query.filter(models.SalaryIncrement.status == status)
        
    return query.order_by(models.SalaryIncrement.created_at.desc()).all()


@router.post("/recommend", response_model=SalaryIncrementResponse)
def recommend_increment(
    data: SalaryIncrementRecommendRequest,
    db: Session = Depends(get_db),
    tl: models.User = Depends(require_tl_or_admin)
):
    user = db.query(models.User).filter(models.User.id == data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if tl.role == models.UserRole.tl and user.team_leader_id != tl.id:
        raise HTTPException(status_code=403, detail="Can only recommend increments for your own team members")

    prev_salary = user.salary or 0.0
    increment_amount = data.recommended_salary - prev_salary
    increment_pct = round((increment_amount / prev_salary * 100) if prev_salary > 0 else 0, 2)

    record = models.SalaryIncrement(
        user_id=data.user_id,
        previous_salary=prev_salary,
        new_salary=data.recommended_salary,
        increment_amount=increment_amount,
        increment_percentage=increment_pct,
        effective_date=data.effective_date,
        reason=data.reason,
        performance_rating=data.performance_rating or "Exceeds Expectations",
        status="pending_approval",
        recommended_by=tl.id
    )
    db.add(record)
    
    # Notify Admin
    admins = db.query(models.User).filter(models.User.role == models.UserRole.admin).all()
    for admin in admins:
        notif = models.Notification(
            user_id=admin.id,
            title="New Increment Recommendation",
            message=f"{tl.full_name} recommended a salary increment of {increment_pct}% for {user.full_name}.",
            type=models.NotificationType.general
        )
        db.add(notif)

    db.add(models.AuditLog(user_id=tl.id, action="recommend_salary_increment", details=f"Recommendation for {user.email}: {prev_salary} → {data.recommended_salary}"))
    db.commit()
    db.refresh(record)
    return record


@router.put("/increments/{increment_id}/review", response_model=SalaryIncrementResponse)
def review_increment(
    increment_id: int,
    data: SalaryIncrementReviewRequest,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin)
):
    record = db.query(models.SalaryIncrement).filter(models.SalaryIncrement.id == increment_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Increment record not found")

    user = db.query(models.User).filter(models.User.id == record.user_id).first()
    
    if data.action == "approved":
        record.status = "approved"
        record.approved_by = admin.id
        if user:
            user.salary = record.new_salary
            notif = models.Notification(
                user_id=user.id,
                title="Salary Increment Approved",
                message=f"Your salary increment has been approved! New Monthly Salary: ₹{record.new_salary:,.0f} (+{record.increment_percentage}%)",
                type=models.NotificationType.general
            )
            db.add(notif)
    else:
        record.status = "rejected"
        record.approved_by = admin.id
        if user:
            notif = models.Notification(
                user_id=user.id,
                title="Salary Review Note",
                message=f"Your recent salary increment review was marked as rejected.",
                type=models.NotificationType.general
            )
            db.add(notif)

    db.add(models.AuditLog(user_id=admin.id, action="review_salary_increment", details=f"Admin {data.action} increment for user_id={record.user_id}"))
    db.commit()
    db.refresh(record)
    return record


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
        performance_rating=data.performance_rating or "Meets Expectations",
        status="approved",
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


@router.get("/payslip", response_model=PayslipResponse)
def get_payslip(
    user_id: Optional[int] = None,
    month: Optional[str] = None,
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    target_user_id = current_user.id
    if user_id and current_user.role in [models.UserRole.admin, models.UserRole.tl]:
        target_user_id = user_id
        
    user = db.query(models.User).filter(models.User.id == target_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    now = datetime.now()
    m_str = month or now.strftime("%B")
    y_val = year or now.year

    gross = user.salary or 0.0
    basic = round(gross * 0.50, 2)
    hra = round(gross * 0.30, 2)
    special = round(gross * 0.20, 2)
    
    pf = round(basic * 0.12, 2) if gross > 0 else 0.0
    tax = round(gross * 0.10, 2) if gross > 50000 else 0.0
    total_ded = round(pf + tax, 2)
    net = round(gross - total_ded, 2)

    return PayslipResponse(
        employee_name=user.full_name,
        employee_id=user.employee_id or f"EMP{user.id:03d}",
        designation=user.designation or "Employee",
        department=user.department.name if user.department else "General",
        month=m_str,
        year=y_val,
        basic_salary=basic,
        hra=hra,
        special_allowance=special,
        gross_salary=gross,
        pf_deduction=pf,
        tax_deduction=tax,
        total_deductions=total_ded,
        net_salary=net
    )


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


@router.get("/export")
def export_salary_report(
    format: str = "pdf",
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin)
):
    users = db.query(models.User).filter(models.User.is_active == True).all()
    rows = []
    for u in users:
        gross = u.salary or 0.0
        basic = round(gross * 0.5, 2)
        net = round(gross * 0.82, 2)
        rows.append({
            "employee_id": u.employee_id or f"EMP{u.id:03d}",
            "name": u.full_name,
            "role": u.role.value,
            "department": u.department.name if u.department else "N/A",
            "monthly_salary": gross,
            "basic": basic,
            "net_salary": net
        })
    return {
        "report_type": "Salary Report",
        "format": format.lower(),
        "generated_at": datetime.utcnow().isoformat(),
        "total_count": len(rows),
        "data": rows
    }

