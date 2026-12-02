from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..auth import get_current_user, require_admin, require_tl_or_admin, get_password_hash
from ..schemas import UserCreate, UserUpdate, UserResponse
from .. import models

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/", response_model=List[UserResponse])
def list_users(
    role: Optional[str] = None,
    department_id: Optional[int] = None,
    tl_id: Optional[int] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.User)
    if current_user.role == models.UserRole.tl:
        query = query.filter(models.User.team_leader_id == current_user.id)
    elif current_user.role == models.UserRole.employee:
        raise HTTPException(status_code=403, detail="Access denied")
    if role:
        query = query.filter(models.User.role == role)
    if department_id:
        query = query.filter(models.User.department_id == department_id)
    if tl_id:
        query = query.filter(models.User.team_leader_id == tl_id)
    if is_active is not None:
        query = query.filter(models.User.is_active == is_active)
    return query.all()


@router.post("/", response_model=UserResponse)
def create_user(user_data: UserCreate, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    existing = db.query(models.User).filter(models.User.email == user_data.email.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = models.User(
        email=user_data.email.lower(),
        password_hash=get_password_hash(user_data.password),
        full_name=user_data.full_name,
        role=user_data.role,
        department_id=user_data.department_id,
        team_leader_id=user_data.team_leader_id,
        phone=user_data.phone,
        address=user_data.address,
        joining_date=user_data.joining_date,
        employee_id=user_data.employee_id,
        designation=user_data.designation,
        salary=user_data.salary or 0.0,
    )
    db.add(user)
    db.flush()
    # Create default leave balance
    balance = models.LeaveBalance(user_id=user.id)
    db.add(balance)
    # Audit log
    db.add(models.AuditLog(user_id=admin.id, action="create_user", details=f"Created user {user.email} with role {user.role}"))
    db.commit()
    db.refresh(user)
    return user


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if current_user.role == models.UserRole.employee and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return user


@router.put("/{user_id}", response_model=UserResponse)
def update_user(user_id: int, user_data: UserUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if current_user.role == models.UserRole.employee and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    if current_user.role == models.UserRole.employee:
        # Employees can only update limited fields
        if user_data.full_name:
            user.full_name = user_data.full_name
        if user_data.phone:
            user.phone = user_data.phone
        if user_data.address:
            user.address = user_data.address
    else:
        for field, value in user_data.model_dump(exclude_unset=True).items():
            setattr(user, field, value)
    db.add(models.AuditLog(user_id=current_user.id, action="update_user", details=f"Updated user {user.email}"))
    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}")
def deactivate_user(user_id: int, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = False
    db.add(models.AuditLog(user_id=admin.id, action="deactivate_user", details=f"Deactivated user {user.email}"))
    db.commit()
    return {"message": "User deactivated"}


@router.post("/{user_id}/activate")
def activate_user(user_id: int, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = True
    db.add(models.AuditLog(user_id=admin.id, action="activate_user", details=f"Activated user {user.email}"))
    db.commit()
    return {"message": "User activated"}


@router.post("/{user_id}/reset-password")
def reset_user_password(user_id: int, new_password: dict, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.password_hash = get_password_hash(new_password.get("password", "TempPass123!"))
    db.add(models.AuditLog(user_id=admin.id, action="reset_password", details=f"Reset password for {user.email}"))
    db.commit()
    return {"message": "Password reset successfully"}
