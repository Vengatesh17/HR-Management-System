from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, date
from .models import UserRole, AttendanceStatus, LeaveType, LeaveStatus, NotificationType


# Auth
class LoginRequest(BaseModel):
    email: str
    password: str
    remember_me: bool = False


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class RefreshRequest(BaseModel):
    refresh_token: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class ResetPasswordRequest(BaseModel):
    email: str


# Department
class DepartmentCreate(BaseModel):
    name: str
    description: Optional[str] = None


class DepartmentResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    employee_count: Optional[int] = 0
    created_at: datetime

    class Config:
        from_attributes = True


# User
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: UserRole = UserRole.employee
    department_id: Optional[int] = None
    team_leader_id: Optional[int] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    joining_date: Optional[date] = None
    employee_id: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[float] = 0.0


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    department_id: Optional[int] = None
    team_leader_id: Optional[int] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    is_active: Optional[bool] = None


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: UserRole
    department_id: Optional[int]
    team_leader_id: Optional[int]
    phone: Optional[str]
    address: Optional[str]
    joining_date: Optional[date]
    employee_id: Optional[str]
    designation: Optional[str]
    salary: Optional[float]
    is_active: bool
    created_at: datetime
    department: Optional[DepartmentResponse] = None

    class Config:
        from_attributes = True


TokenResponse.model_rebuild()


# Attendance
class CheckInRequest(BaseModel):
    notes: Optional[str] = None


class CheckOutRequest(BaseModel):
    notes: Optional[str] = None


class AttendanceResponse(BaseModel):
    id: int
    user_id: int
    date: date
    check_in: Optional[datetime]
    check_out: Optional[datetime]
    working_hours: float
    overtime_hours: float
    status: AttendanceStatus
    is_late: bool
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class AttendanceWithUser(AttendanceResponse):
    user: Optional[UserResponse] = None


# Leave
class LeaveApplyRequest(BaseModel):
    leave_type: LeaveType
    start_date: date
    end_date: date
    reason: str


class LeaveReviewRequest(BaseModel):
    status: str  # "approved" or "rejected"
    comment: Optional[str] = None


class LeaveResponse(BaseModel):
    id: int
    user_id: int
    leave_type: LeaveType
    start_date: date
    end_date: date
    days: float
    reason: str
    status: LeaveStatus
    tl_comment: Optional[str]
    admin_comment: Optional[str]
    created_at: datetime
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True


class LeaveBalanceResponse(BaseModel):
    sick_days: float
    casual_days: float
    annual_days: float
    emergency_days: float
    maternity_days: float
    paternity_days: float

    class Config:
        from_attributes = True


# Holiday
class HolidayCreate(BaseModel):
    name: str
    date: date
    description: Optional[str] = None
    is_recurring: bool = False


class HolidayResponse(BaseModel):
    id: int
    name: str
    date: date
    description: Optional[str]
    is_recurring: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Notification
class NotificationCreate(BaseModel):
    user_id: Optional[int] = None  # None = broadcast to all
    title: str
    message: str
    type: NotificationType = NotificationType.general


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    type: NotificationType
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Salary Increment & Payslip
class SalaryIncrementCreate(BaseModel):
    user_id: int
    new_salary: float
    effective_date: date
    reason: Optional[str] = None
    performance_rating: Optional[str] = "Meets Expectations"


class SalaryIncrementRecommendRequest(BaseModel):
    user_id: int
    recommended_salary: float
    effective_date: date
    reason: str
    performance_rating: Optional[str] = "Exceeds Expectations"


class SalaryIncrementReviewRequest(BaseModel):
    action: str  # "approved" or "rejected"
    admin_notes: Optional[str] = None


class SalaryIncrementResponse(BaseModel):
    id: int
    user_id: int
    previous_salary: float
    new_salary: float
    increment_amount: float
    increment_percentage: float
    effective_date: date
    reason: Optional[str]
    performance_rating: Optional[str] = None
    status: Optional[str] = "approved"
    recommended_by: Optional[int] = None
    approved_by: Optional[int] = None
    created_at: datetime
    user: Optional[UserResponse] = None
    recommender: Optional[UserResponse] = None

    class Config:
        from_attributes = True


class PayslipResponse(BaseModel):
    employee_name: str
    employee_id: str
    designation: Optional[str]
    department: Optional[str]
    month: str
    year: int
    basic_salary: float
    hra: float
    special_allowance: float
    gross_salary: float
    pf_deduction: float
    tax_deduction: float
    total_deductions: float
    net_salary: float



# Audit Log
class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int]
    action: str
    details: Optional[str]
    ip_address: Optional[str]
    created_at: datetime
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True


# Dashboard
class AdminDashboardStats(BaseModel):
    total_employees: int
    total_tls: int
    present_today: int
    absent_today: int
    on_leave_today: int
    pending_leave_requests: int
    monthly_attendance_percentage: float
    total_departments: int


class TLDashboardStats(BaseModel):
    team_count: int
    present_today: int
    absent_today: int
    on_leave_today: int
    pending_leave_requests: int


class EmployeeDashboardStats(BaseModel):
    today_status: str
    check_in_time: Optional[str]
    check_out_time: Optional[str]
    working_hours_today: float
    monthly_present: int
    monthly_absent: int
    monthly_percentage: float
    leave_balance: Optional[LeaveBalanceResponse]
    upcoming_holidays: List[HolidayResponse]
    unread_notifications: int


# Company Settings
class CompanySettingsUpdate(BaseModel):
    company_name: Optional[str] = None
    work_start_time: Optional[str] = None
    work_end_time: Optional[str] = None
    late_threshold_minutes: Optional[int] = None
    half_day_hours: Optional[float] = None
    working_days: Optional[str] = None
    timezone: Optional[str] = None


class CompanySettingsResponse(BaseModel):
    id: int
    company_name: str
    work_start_time: str
    work_end_time: str
    late_threshold_minutes: int
    half_day_hours: float
    working_days: str
    timezone: str

    class Config:
        from_attributes = True
