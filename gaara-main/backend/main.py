import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app import models
from app.routers import auth, users, attendance, leaves, departments, holidays, notifications, reports, salary, audit, settings
from app.auth import get_password_hash
from sqlalchemy.orm import Session
from datetime import date

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="HR Management API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(attendance.router, prefix="/api")
app.include_router(leaves.router, prefix="/api")
app.include_router(departments.router, prefix="/api")
app.include_router(holidays.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(salary.router, prefix="/api")
app.include_router(audit.router, prefix="/api")
app.include_router(settings.router, prefix="/api")


@app.on_event("startup")
def seed_initial_data():
    """Seed initial admin user, departments, and holidays if DB is empty."""
    db = Session(engine)
    try:
        # Company settings
        if not db.query(models.CompanySettings).first():
            db.add(models.CompanySettings(company_name="TechCorp IT Solutions"))
            db.commit()

        # Departments
        if not db.query(models.Department).first():
            depts = ["Engineering", "QA", "DevOps", "Design", "HR", "Finance", "Sales", "Marketing"]
            for d in depts:
                db.add(models.Department(name=d))
            db.commit()

        # Super Admin
        if not db.query(models.User).filter(models.User.role == models.UserRole.admin).first():
            eng_dept = db.query(models.Department).filter(models.Department.name == "Engineering").first()
            admin = models.User(
                email="admin@company.com",
                password_hash=get_password_hash("Admin@123"),
                full_name="Super Admin",
                role=models.UserRole.admin,
                department_id=eng_dept.id if eng_dept else None,
                employee_id="EMP001",
                designation="System Administrator",
                salary=150000.0,
                joining_date=date(2020, 1, 1),
                is_active=True
            )
            db.add(admin)
            db.flush()
            db.add(models.LeaveBalance(user_id=admin.id))

            # Team Leader
            tl = models.User(
                email="tl@company.com",
                password_hash=get_password_hash("TL@123456"),
                full_name="Alex Johnson",
                role=models.UserRole.tl,
                department_id=eng_dept.id if eng_dept else None,
                employee_id="EMP002",
                designation="Engineering Team Lead",
                salary=120000.0,
                joining_date=date(2021, 3, 15),
                is_active=True
            )
            db.add(tl)
            db.flush()
            db.add(models.LeaveBalance(user_id=tl.id))

            # Sample Employees
            employees = [
                ("employee@company.com", "Employee@123", "John Smith", "EMP003", "Software Engineer", 80000.0),
                ("jane@company.com", "Jane@123456", "Jane Doe", "EMP004", "Senior Developer", 95000.0),
                ("mike@company.com", "Mike@123456", "Mike Chen", "EMP005", "Frontend Developer", 75000.0),
            ]
            for email, pwd, name, emp_id, desig, sal in employees:
                emp = models.User(
                    email=email,
                    password_hash=get_password_hash(pwd),
                    full_name=name,
                    role=models.UserRole.employee,
                    department_id=eng_dept.id if eng_dept else None,
                    team_leader_id=tl.id,
                    employee_id=emp_id,
                    designation=desig,
                    salary=sal,
                    joining_date=date(2022, 6, 1),
                    is_active=True
                )
                db.add(emp)
                db.flush()
                db.add(models.LeaveBalance(user_id=emp.id))

            db.commit()

        # Holidays
        if not db.query(models.Holiday).first():
            holidays_data = [
                ("New Year's Day", date(2026, 1, 1), True),
                ("Republic Day", date(2026, 1, 26), True),
                ("Holi", date(2026, 3, 14), False),
                ("Good Friday", date(2026, 4, 3), False),
                ("Independence Day", date(2026, 8, 15), True),
                ("Gandhi Jayanti", date(2026, 10, 2), True),
                ("Diwali", date(2026, 10, 20), False),
                ("Christmas Day", date(2026, 12, 25), True),
            ]
            for name, d, recurring in holidays_data:
                db.add(models.Holiday(name=name, date=d, is_recurring=recurring))
            db.commit()

    except Exception as e:
        db.rollback()
        print(f"Seeding error (likely already seeded): {e}")
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "HR Management API is running"}
