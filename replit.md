# HR Manager — Employee Attendance & HR Management System

A full-stack enterprise HR application built with React Native (Expo) + FastAPI + PostgreSQL.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native (Expo SDK 54), React Navigation |
| Backend | FastAPI (Python 3.11), SQLAlchemy ORM |
| Database | PostgreSQL (Replit built-in) |
| Auth | JWT + Refresh Tokens, bcrypt password hashing |

## Running the App

Two workflows run simultaneously:

| Workflow | Command | Port |
|---------|---------|------|
| **Start application** | `npx expo start --web --port 5000` | 5000 (web preview) |
| **Start Backend** | `cd backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload` | 8000 (API) |

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@company.com | Admin@123 |
| Team Leader | tl@company.com | TL@123456 |
| Employee | employee@company.com | Employee@123 |

## Project Structure

```
backend/
  main.py                  # FastAPI app entry, DB init, seed data
  app/
    models.py              # SQLAlchemy models (User, Attendance, Leave, etc.)
    schemas.py             # Pydantic request/response schemas
    auth.py                # JWT utilities, bcrypt password hashing, RBAC
    database.py            # DB engine & session
    config.py              # Settings (reads SESSION_SECRET, DATABASE_URL)
    routers/               # One router per domain:
      auth.py              #   Login, refresh, change password
      users.py             #   Employee/TL CRUD, activate/deactivate
      attendance.py        #   Check-in, check-out, history, reports
      leaves.py            #   Apply, approve/reject, balance
      departments.py       #   Department CRUD
      holidays.py          #   Holiday calendar
      notifications.py     #   Send & read notifications
      reports.py           #   Dashboard stats for all 3 roles
      salary.py            #   Salary increments & payroll summary
      audit.py             #   Audit log access
      settings.py          #   Company settings CRUD

src/
  api/
    client.js              # Axios instance — auto-detects Replit dev URL for port 8000
    index.js               # All API call helpers (authAPI, usersAPI, etc.)
  context/
    AuthContext.jsx        # Auth state, login/logout, token storage
    ThemeContext.jsx       # Dark/light theme toggle
  theme/
    index.js               # Color palette, spacing, typography tokens
  components/
    GlassCard.jsx          # Glassmorphism-style card
    StatCard.jsx           # KPI stat widget
    Header.jsx             # Shared screen header with back/action buttons
    AttendanceBadge.jsx    # Status chip (present/late/absent/etc.)
    LoadingScreen.jsx      # Animated loading state
    Toast.jsx              # Success/error toast notifications
  screens/
    auth/LoginScreen.jsx
    employee/              # Dashboard, CheckIn/Out, History, Leave, Profile
    tl/                    # TL Dashboard, Team Attendance, Leave Approvals
    admin/                 # Admin Dashboard + all management screens
  navigation/
    AppNavigator.jsx       # Root: role-based navigator switching
    EmployeeNavigator.jsx  # Bottom tabs + stack for employee
    TLNavigator.jsx        # Bottom tabs + stack for TL
    AdminNavigator.jsx     # Bottom tabs + stack for admin
```

## API Base URL (Web)

The API client (`src/api/client.js`) auto-detects the Replit dev domain and constructs the backend URL by substituting port `8000` into the hostname. No env var needed in dev.

## Environment Secrets

- `SESSION_SECRET` — used as JWT signing key (set in Replit Secrets)
- `DATABASE_URL` — auto-provided by Replit PostgreSQL

## User Preferences
