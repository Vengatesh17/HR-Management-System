from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import require_admin, get_current_user
from ..schemas import CompanySettingsUpdate, CompanySettingsResponse
from .. import models

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("/", response_model=CompanySettingsResponse)
def get_settings(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    settings = db.query(models.CompanySettings).first()
    if not settings:
        settings = models.CompanySettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.put("/", response_model=CompanySettingsResponse)
def update_settings(data: CompanySettingsUpdate, db: Session = Depends(get_db), admin: models.User = Depends(require_admin)):
    settings = db.query(models.CompanySettings).first()
    if not settings:
        settings = models.CompanySettings()
        db.add(settings)
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(settings, k, v)
    db.add(models.AuditLog(user_id=admin.id, action="update_settings", details="Company settings updated"))
    db.commit()
    db.refresh(settings)
    return settings
