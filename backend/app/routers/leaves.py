from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, datetime
from ..database import get_db
from ..auth import get_current_user, require_admin, require_tl_or_admin
from ..schemas import LeaveApplyRequest, LeaveReviewRequest, LeaveResponse, LeaveBalanceResponse
from .. import models

router = APIRouter(prefix="/leaves", tags=["leaves"])


def calculate_leave_days(start: date, end: date) -> float:
    delta = (end - start).days + 1
    return max(1.0, float(delta))


@router.post("/apply", response_model=LeaveResponse)
def apply_leave(request: LeaveApplyRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if request.end_date < request.start_date:
        raise HTTPException(status_code=400, detail="End date must be after start date")

    # Check for overlapping leave
    overlap = db.query(models.Leave).filter(
        models.Leave.user_id == current_user.id,
        models.Leave.status.notin_([models.LeaveStatus.rejected, models.LeaveStatus.tl_rejected]),
        models.Leave.start_date <= request.end_date,
        models.Leave.end_date >= request.start_date
    ).first()
    if overlap:
        raise HTTPException(status_code=400, detail="You already have a leave request for these dates")

    days = calculate_leave_days(request.start_date, request.end_date)
    leave = models.Leave(
        user_id=current_user.id,
        leave_type=request.leave_type,
        start_date=request.start_date,
        end_date=request.end_date,
        days=days,
        reason=request.reason,
        tl_id=current_user.team_leader_id
    )
    db.add(leave)

    # Send notification to TL if exists
    if current_user.team_leader_id:
        notif = models.Notification(
            user_id=current_user.team_leader_id,
            title="New Leave Request",
            message=f"{current_user.full_name} has applied for {request.leave_type.value} leave from {request.start_date} to {request.end_date}",
            type=models.NotificationType.general
        )
        db.add(notif)

    db.commit()
    db.refresh(leave)
    return leave


@router.get("/my", response_model=List[LeaveResponse])
def get_my_leaves(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.Leave).filter(models.Leave.user_id == current_user.id)
    if status:
        query = query.filter(models.Leave.status == status)
    return query.order_by(models.Leave.created_at.desc()).all()


@router.get("/balance", response_model=LeaveBalanceResponse)
def get_leave_balance(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    balance = db.query(models.LeaveBalance).filter(models.LeaveBalance.user_id == current_user.id).first()
    if not balance:
        balance = models.LeaveBalance(user_id=current_user.id)
        db.add(balance)
        db.commit()
        db.refresh(balance)
    return balance


@router.get("/pending", response_model=List[LeaveResponse])
def get_pending_leaves(db: Session = Depends(get_db), current_user: models.User = Depends(require_tl_or_admin)):
    query = db.query(models.Leave)
    if current_user.role == models.UserRole.tl:
        team_ids = [u.id for u in current_user.team_members]
        query = query.filter(
            models.Leave.user_id.in_(team_ids),
            models.Leave.status == models.LeaveStatus.pending
        )
    else:
        query = query.filter(models.Leave.status.in_([models.LeaveStatus.pending, models.LeaveStatus.tl_approved]))
    return query.order_by(models.Leave.created_at.desc()).all()


@router.get("/all", response_model=List[LeaveResponse])
def get_all_leaves(
    status: Optional[str] = None,
    user_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_tl_or_admin)
):
    query = db.query(models.Leave)
    if current_user.role == models.UserRole.tl:
        team_ids = [u.id for u in current_user.team_members]
        query = query.filter(models.Leave.user_id.in_(team_ids))
    if status:
        query = query.filter(models.Leave.status == status)
    if user_id:
        query = query.filter(models.Leave.user_id == user_id)
    return query.order_by(models.Leave.created_at.desc()).all()


@router.put("/{leave_id}/review", response_model=LeaveResponse)
def review_leave(leave_id: int, request: LeaveReviewRequest, db: Session = Depends(get_db), current_user: models.User = Depends(require_tl_or_admin)):
    leave = db.query(models.Leave).filter(models.Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave not found")

    now = datetime.utcnow()
    action = request.status.lower()

    if current_user.role == models.UserRole.tl:
        if action == "approved":
            leave.status = models.LeaveStatus.tl_approved
        else:
            leave.status = models.LeaveStatus.tl_rejected
        leave.tl_comment = request.comment
        leave.tl_reviewed_at = now
    else:  # admin
        if action == "approved":
            leave.status = models.LeaveStatus.approved
            # Deduct from leave balance
            balance = db.query(models.LeaveBalance).filter(models.LeaveBalance.user_id == leave.user_id).first()
            if balance:
                lt = leave.leave_type.value
                if lt == "sick":
                    balance.sick_days = max(0, balance.sick_days - leave.days)
                elif lt == "casual":
                    balance.casual_days = max(0, balance.casual_days - leave.days)
                elif lt == "annual":
                    balance.annual_days = max(0, balance.annual_days - leave.days)
                elif lt == "emergency":
                    balance.emergency_days = max(0, balance.emergency_days - leave.days)
        else:
            leave.status = models.LeaveStatus.rejected
        leave.admin_comment = request.comment
        leave.admin_reviewed_at = now

    # Notify employee
    status_text = "approved" if "approved" in leave.status.value else "rejected"
    notif = models.Notification(
        user_id=leave.user_id,
        title=f"Leave {status_text.capitalize()}",
        message=f"Your {leave.leave_type.value} leave from {leave.start_date} to {leave.end_date} has been {status_text}.",
        type=models.NotificationType.leave_approved if status_text == "approved" else models.NotificationType.leave_rejected
    )
    db.add(notif)
    db.commit()
    db.refresh(leave)
    return leave
