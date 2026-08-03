from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, Text, Date, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from .database import Base


class UserRole(str, enum.Enum):
    employee = "employee"
    tl = "tl"
    admin = "admin"


class AttendanceStatus(str, enum.Enum):
    present = "present"
    absent = "absent"
    half_day = "half_day"
    late = "late"
    holiday = "holiday"
    weekend = "weekend"


class LeaveType(str, enum.Enum):
    sick = "sick"
    casual = "casual"
    annual = "annual"
    emergency = "emergency"
    maternity = "maternity"
    paternity = "paternity"


class LeaveStatus(str, enum.Enum):
    pending = "pending"
    tl_approved = "tl_approved"
    tl_rejected = "tl_rejected"
    approved = "approved"
    rejected = "rejected"


class NotificationType(str, enum.Enum):
    check_in_reminder = "check_in_reminder"
    leave_approved = "leave_approved"
    leave_rejected = "leave_rejected"
    announcement = "announcement"
    holiday = "holiday"
    general = "general"


class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    users = relationship("User", back_populates="department")


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(200), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.employee, nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    team_leader_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    phone = Column(String(20))
    address = Column(Text)
    joining_date = Column(Date)
    employee_id = Column(String(50), unique=True)
    designation = Column(String(100))
    salary = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    profile_image = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    department = relationship("Department", back_populates="users")
    team_leader = relationship("User", remote_side="User.id", foreign_keys=[team_leader_id])
    team_members = relationship("User", foreign_keys=[team_leader_id])
    attendances = relationship("Attendance", back_populates="user", foreign_keys="Attendance.user_id")
    leaves = relationship("Leave", back_populates="user", foreign_keys="Leave.user_id")
    notifications = relationship("Notification", back_populates="user", foreign_keys="Notification.user_id")
    salary_increments = relationship("SalaryIncrement", back_populates="user", foreign_keys="SalaryIncrement.user_id")
    audit_logs = relationship("AuditLog", back_populates="user")


class Attendance(Base):
    __tablename__ = "attendance"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False)
    check_in = Column(DateTime(timezone=True))
    check_out = Column(DateTime(timezone=True))
    working_hours = Column(Float, default=0.0)
    overtime_hours = Column(Float, default=0.0)
    status = Column(Enum(AttendanceStatus), default=AttendanceStatus.absent)
    is_late = Column(Boolean, default=False)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="attendances", foreign_keys=[user_id])


class Leave(Base):
    __tablename__ = "leaves"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    leave_type = Column(Enum(LeaveType), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    days = Column(Float, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(Enum(LeaveStatus), default=LeaveStatus.pending)
    tl_id = Column(Integer, ForeignKey("users.id"))
    tl_comment = Column(Text)
    tl_reviewed_at = Column(DateTime(timezone=True))
    admin_comment = Column(Text)
    admin_reviewed_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="leaves", foreign_keys=[user_id])
    tl = relationship("User", foreign_keys=[tl_id])


class LeaveBalance(Base):
    __tablename__ = "leave_balances"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    sick_days = Column(Float, default=10.0)
    casual_days = Column(Float, default=12.0)
    annual_days = Column(Float, default=15.0)
    emergency_days = Column(Float, default=5.0)
    maternity_days = Column(Float, default=90.0)
    paternity_days = Column(Float, default=15.0)
    year = Column(Integer)

    user = relationship("User")


class Holiday(Base):
    __tablename__ = "holidays"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    date = Column(Date, nullable=False)
    description = Column(Text)
    is_recurring = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(Enum(NotificationType), default=NotificationType.general)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="notifications", foreign_keys=[user_id])


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String(200), nullable=False)
    details = Column(Text)
    ip_address = Column(String(50))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="audit_logs")


class SalaryIncrement(Base):
    __tablename__ = "salary_increments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    previous_salary = Column(Float, nullable=False)
    new_salary = Column(Float, nullable=False)
    increment_amount = Column(Float, nullable=False)
    increment_percentage = Column(Float, nullable=False)
    effective_date = Column(Date, nullable=False)
    reason = Column(Text)
    performance_rating = Column(String(100), nullable=True)
    status = Column(String(50), default="approved")  # approved, pending_approval, rejected
    recommended_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="salary_increments", foreign_keys=[user_id])
    recommender = relationship("User", foreign_keys=[recommended_by])
    approver = relationship("User", foreign_keys=[approved_by])



class CompanySettings(Base):
    __tablename__ = "company_settings"
    id = Column(Integer, primary_key=True, index=True)
    company_name = Column(String(200), default="My IT Company")
    work_start_time = Column(String(10), default="09:00")
    work_end_time = Column(String(10), default="18:00")
    late_threshold_minutes = Column(Integer, default=15)
    half_day_hours = Column(Float, default=4.0)
    working_days = Column(String(50), default="Mon,Tue,Wed,Thu,Fri")
    timezone = Column(String(100), default="Asia/Kolkata")
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
