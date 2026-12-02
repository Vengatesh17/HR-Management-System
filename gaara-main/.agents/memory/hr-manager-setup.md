---
name: HR Manager full-stack setup
description: Architecture decisions and quirks for the HR Manager app (FastAPI + Expo web + PostgreSQL).
---

## Rule
Use `bcrypt` directly for password hashing — do NOT use `passlib[bcrypt]`.

**Why:** passlib tries to read `bcrypt.__about__.__version__` which was removed in newer bcrypt versions, causing a trapped error and fallback to a broken code path that raises "password cannot be longer than 72 bytes" even for short passwords.

**How to apply:** In `backend/app/auth.py`, import bcrypt directly and call `bcrypt.hashpw` / `bcrypt.checkpw` with `.encode("utf-8")`.

## Ports
- Frontend (Expo web): port 5000 — webview output type
- Backend (FastAPI): port 8000 — console output type
- Both run as separate Replit workflows: "Start application" and "Start Backend"

## Seed Credentials
- admin@company.com / Admin@123 → Super Admin
- tl@company.com / TL@123456 → Team Leader  
- employee@company.com / Employee@123 → Employee

## DB Schema
All tables created by SQLAlchemy `Base.metadata.create_all()` on startup. Seed runs on every startup but is guarded by `if not db.query(...).first()` checks.
