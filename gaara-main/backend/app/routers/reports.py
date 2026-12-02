from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import Optional, List
from datetime import date
from calendar import monthrange
from ..database import get_db
from ..auth import get_current_user, require_admin, require_tl_or_admin
from .. import models

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/dashboard/admin")
def admin_dashboard(db: Session = Depends(get_db), current_user: models.User = Depends(require_admin)):
    today = date.today()
    total_employees = db.query(models.User).filter(models.User.role == models.UserRole.employee, models.User.is_active == True).count()
    total_tls = db.query(models.User).filter(models.User.role == models.UserRole.tl, models.User.is_active == True).count()
    total_departments = db.query(models.Department).count()

    present_today = db.query(models.Attendance).filter(
        models.Attendance.date == today,
        models.Attendance.status.in_([models.AttendanceStatus.present, models.AttendanceStatus.late])
    ).count()

    on_leave = db.query(models.Leave).filter(
        models.Leave.start_date <= today,
        models.Leave.end_date >= today,
        models.Leave.status == models.LeaveStatus.approved
    ).count()

    absent_today = total_employees - present_today - on_leave

    pending_leaves = db.query(models.Leave).filter(
        models.Leave.status.in_([models.LeaveStatus.pending, models.LeaveStatus.tl_approved])
    ).count()

    _, days_in_month = monthrange(today.year, today.month)
    start = date(today.year, today.month, 1)
    total_expected = total_employees * today.day
    total_present = db.query(models.Attendance).filter(
        models.Attendance.date >= start,
        models.Attendance.date <= today,
        models.Attendance.status.in_([models.AttendanceStatus.present, models.AttendanceStatus.late])
    ).count()
    monthly_pct = round((total_present / total_expected * 100) if total_expected > 0 else 0, 1)

    return {
        "total_employees": total_employees,
        "total_tls": total_tls,
        "total_departments": total_departments,
        "present_today": present_today,
        "absent_today": max(0, absent_today),
        "on_leave_today": on_leave,
        "pending_leave_requests": pending_leaves,
        "monthly_attendance_percentage": monthly_pct
    }


@router.get("/dashboard/tl")
def tl_dashboard(db: Session = Depends(get_db), current_user: models.User = Depends(require_tl_or_admin)):
    today = date.today()
    if current_user.role == models.UserRole.tl:
        team_ids = [u.id for u in current_user.team_members]
    else:
        team_ids = [u.id for u in db.query(models.User).filter(models.User.is_active == True, models.User.role == models.UserRole.employee).all()]

    team_count = len(team_ids)
    present = db.query(models.Attendance).filter(
        models.Attendance.user_id.in_(team_ids),
        models.Attendance.date == today,
        models.Attendance.status.in_([models.AttendanceStatus.present, models.AttendanceStatus.late])
    ).count()
    on_leave = db.query(models.Leave).filter(
        models.Leave.user_id.in_(team_ids),
        models.Leave.start_date <= today,
        models.Leave.end_date >= today,
        models.Leave.status == models.LeaveStatus.approved
    ).count()
    pending = db.query(models.Leave).filter(
        models.Leave.user_id.in_(team_ids),
        models.Leave.status == models.LeaveStatus.pending
    ).count()

    return {
        "team_count": team_count,
        "present_today": present,
        "absent_today": max(0, team_count - present - on_leave),
        "on_leave_today": on_leave,
        "pending_leave_requests": pending
    }


@router.get("/dashboard/employee")
def employee_dashboard(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    today = date.today()
    attendance = db.query(models.Attendance).filter(
        models.Attendance.user_id == current_user.id,
        models.Attendance.date == today
    ).first()

    _, days_in_month = monthrange(today.year, today.month)
    start = date(today.year, today.month, 1)
    monthly = db.query(models.Attendance).filter(
        models.Attendance.user_id == current_user.id,
        models.Attendance.date >= start,
        models.Attendance.date <= today
    ).all()
    present = sum(1 for r in monthly if r.status in [models.AttendanceStatus.present, models.AttendanceStatus.late])

    balance = db.query(models.LeaveBalance).filter(models.LeaveBalance.user_id == current_user.id).first()
    upcoming = db.query(models.Holiday).filter(models.Holiday.date >= today).order_by(models.Holiday.date).limit(3).all()
    unread = db.query(models.Notification).filter(
        models.Notification.user_id == current_user.id,
        models.Notification.is_read == False
    ).count()

    working_days = today.day - 2  # rough estimate
    pct = round((present / working_days * 100) if working_days > 0 else 0, 1)

    return {
        "today_status": attendance.status.value if attendance else "not_checked_in",
        "check_in_time": attendance.check_in.strftime("%I:%M %p") if attendance and attendance.check_in else None,
        "check_out_time": attendance.check_out.strftime("%I:%M %p") if attendance and attendance.check_out else None,
        "working_hours_today": attendance.working_hours if attendance else 0.0,
        "monthly_present": present,
        "monthly_absent": max(0, working_days - present),
        "monthly_percentage": pct,
        "leave_balance": balance,
        "upcoming_holidays": upcoming,
        "unread_notifications": unread
    }


@router.get("/attendance/monthly")
def monthly_attendance_report(
    year: int,
    month: int,
    department_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_tl_or_admin)
):
    _, days_in_month = monthrange(year, month)
    start = date(year, month, 1)
    end = date(year, month, days_in_month)

    query = db.query(models.User).filter(models.User.is_active == True, models.User.role == models.UserRole.employee)
    if current_user.role == models.UserRole.tl:
        query = query.filter(models.User.team_leader_id == current_user.id)
    if department_id:
        query = query.filter(models.User.department_id == department_id)

    users = query.all()
    result = []
    for user in users:
        records = db.query(models.Attendance).filter(
            models.Attendance.user_id == user.id,
            models.Attendance.date >= start,
            models.Attendance.date <= end
        ).all()
        present = sum(1 for r in records if r.status in [models.AttendanceStatus.present, models.AttendanceStatus.late])
        result.append({
            "user_id": user.id,
            "employee_name": user.full_name,
            "employee_id": user.employee_id,
            "department": user.department.name if user.department else "N/A",
            "present": present,
            "absent": days_in_month - present,
            "percentage": round(present / days_in_month * 100, 1)
        })
    return result


@router.get("/attendance/export")
def export_attendance_report(
    year: int,
    month: int,
    format: str = "pdf",
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_tl_or_admin)
):
    data = monthly_attendance_report(year=year, month=month, db=db, current_user=current_user)
    return {
        "report_type": f"Attendance Report ({month}/{year})",
        "format": format.lower(),
        "generated_by": current_user.full_name,
        "total_records": len(data),
        "data": data
    }


@router.get("/leaves/export")
def export_leaves_report(
    format: str = "pdf",
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_tl_or_admin)
):
    query = db.query(models.Leave)
    if current_user.role == models.UserRole.tl:
        team_ids = [u.id for u in current_user.team_members]
        query = query.filter(models.Leave.user_id.in_(team_ids))
    leaves = query.order_by(models.Leave.created_at.desc()).all()
    
    rows = []
    for l in leaves:
        rows.append({
            "leave_id": l.id,
            "employee_name": l.user.full_name if l.user else "N/A",
            "leave_type": l.leave_type.value,
            "start_date": l.start_date.isoformat(),
            "end_date": l.end_date.isoformat(),
            "days": l.days,
            "status": l.status.value,
            "reason": l.reason
        })
    return {
        "report_type": "Leave Management Report",
        "format": format.lower(),
        "generated_by": current_user.full_name,
        "total_records": len(rows),
        "data": rows
    }

