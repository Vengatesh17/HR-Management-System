from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..auth import require_admin, get_current_user
from ..schemas import DepartmentCreate, DepartmentResponse
from .. import models

router = APIRouter(prefix="/departments", tags=["departments"])


@router.get("/", response_model=List[DepartmentResponse])
def list_departments(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    depts = db.query(models.Department).all()
    result = []
    for d in depts:
        count = db.query(models.User).filter(models.User.department_id == d.id, models.User.is_active == True).count()
        resp = DepartmentResponse.model_validate(d)
        resp.employee_count = count
        result.append(resp)
    return result


@router.post("/", response_model=DepartmentResponse)
def create_department(dept: DepartmentCreate, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    existing = db.query(models.Department).filter(models.Department.name == dept.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Department already exists")
    department = models.Department(name=dept.name, description=dept.description)
    db.add(department)
    db.add(models.AuditLog(user_id=admin.id, action="create_department", details=f"Created department {dept.name}"))
    db.commit()
    db.refresh(department)
    return department


@router.put("/{dept_id}", response_model=DepartmentResponse)
def update_department(dept_id: int, dept: DepartmentCreate, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    department = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")
    department.name = dept.name
    department.description = dept.description
    db.commit()
    db.refresh(department)
    return department


@router.delete("/{dept_id}")
def delete_department(dept_id: int, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    department = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not department:
        raise HTTPException(status_code=404, detail="Department not found")
    db.delete(department)
    db.commit()
    return {"message": "Department deleted"}
