const http = require('http');
const url = require('url');

const PORT = 8000;

// Data state
const users = [
  {
    id: 1,
    email: 'admin@company.com',
    password: 'Admin@123',
    full_name: 'Super Admin',
    role: 'admin',
    department_id: 1,
    team_leader_id: null,
    phone: '+91 9876543210',
    address: 'Tech Park, Building A, Suite 500',
    joining_date: '2020-01-01',
    employee_id: 'EMP001',
    designation: 'System Administrator',
    salary: 150000.0,
    is_active: true,
    created_at: new Date().toISOString(),
    department: { id: 1, name: 'Engineering', description: 'Software Development & IT' }
  },
  {
    id: 2,
    email: 'tl@company.com',
    password: 'TL@123456',
    full_name: 'Alex Johnson',
    role: 'tl',
    department_id: 1,
    team_leader_id: null,
    phone: '+91 9876543211',
    address: 'Innovation Quarter, Block 4',
    joining_date: '2021-03-15',
    employee_id: 'EMP002',
    designation: 'Engineering Team Lead',
    salary: 120000.0,
    is_active: true,
    created_at: new Date().toISOString(),
    department: { id: 1, name: 'Engineering', description: 'Software Development & IT' }
  },
  {
    id: 3,
    email: 'employee@company.com',
    password: 'Employee@123',
    full_name: 'John Smith',
    role: 'employee',
    department_id: 1,
    team_leader_id: 2,
    phone: '+91 9876543212',
    address: 'Green Valley, Flat 202',
    joining_date: '2022-06-01',
    employee_id: 'EMP003',
    designation: 'Software Engineer',
    salary: 80000.0,
    is_active: true,
    created_at: new Date().toISOString(),
    department: { id: 1, name: 'Engineering', description: 'Software Development & IT' }
  },
  {
    id: 4,
    email: 'jane@company.com',
    password: 'Jane@123456',
    full_name: 'Jane Doe',
    role: 'employee',
    department_id: 1,
    team_leader_id: 2,
    phone: '+91 9876543213',
    address: 'Cyber Heights, Flat 104',
    joining_date: '2022-08-15',
    employee_id: 'EMP004',
    designation: 'Senior Developer',
    salary: 95000.0,
    is_active: true,
    created_at: new Date().toISOString(),
    department: { id: 1, name: 'Engineering', description: 'Software Development & IT' }
  }
];

const departments = [
  { id: 1, name: 'Engineering', description: 'Software Engineering & System Architecture', employee_count: 4, created_at: new Date().toISOString() },
  { id: 2, name: 'QA', description: 'Quality Assurance & Testing', employee_count: 2, created_at: new Date().toISOString() },
  { id: 3, name: 'DevOps', description: 'Cloud & Infrastructure Operations', employee_count: 2, created_at: new Date().toISOString() },
  { id: 4, name: 'Design', description: 'UI/UX & Product Design', employee_count: 1, created_at: new Date().toISOString() },
  { id: 5, name: 'HR', description: 'Human Resources & People Ops', employee_count: 1, created_at: new Date().toISOString() },
  { id: 6, name: 'Finance', description: 'Payroll & Corporate Finance', employee_count: 1, created_at: new Date().toISOString() }
];

const holidays = [
  { id: 1, name: "New Year's Day", date: '2026-01-01', description: 'National Holiday', is_recurring: true, created_at: new Date().toISOString() },
  { id: 2, name: 'Republic Day', date: '2026-01-26', description: 'National Holiday', is_recurring: true, created_at: new Date().toISOString() },
  { id: 3, name: 'Holi', date: '2026-03-14', description: 'Festival Holiday', is_recurring: false, created_at: new Date().toISOString() },
  { id: 4, name: 'Independence Day', date: '2026-08-15', description: 'National Holiday', is_recurring: true, created_at: new Date().toISOString() },
  { id: 5, name: 'Diwali', date: '2026-10-20', description: 'Festival Holiday', is_recurring: false, created_at: new Date().toISOString() },
  { id: 6, name: 'Christmas Day', date: '2026-12-25', description: 'Global Holiday', is_recurring: true, created_at: new Date().toISOString() }
];

const leaves = [
  {
    id: 1,
    user_id: 3,
    leave_type: 'casual',
    start_date: '2026-08-10',
    end_date: '2026-08-12',
    days: 3,
    reason: 'Family event and personal work',
    status: 'pending',
    tl_id: 2,
    created_at: new Date().toISOString(),
    user: users[2]
  }
];

const increments = [
  {
    id: 1,
    user_id: 3,
    previous_salary: 70000,
    new_salary: 80000,
    increment_amount: 10000,
    increment_percentage: 14.29,
    effective_date: '2026-01-01',
    reason: 'Annual performance evaluation - Exceeded targets',
    performance_rating: 'Exceeds Expectations',
    status: 'approved',
    recommended_by: 2,
    approved_by: 1,
    created_at: new Date().toISOString(),
    user: users[2],
    recommender: users[1]
  }
];

const notifications = [
  { id: 1, user_id: 3, title: 'Welcome to HR Portal', message: 'Your employee profile is active. Remember to check in daily.', type: 'general', is_read: false, created_at: new Date().toISOString() },
  { id: 2, user_id: 3, title: 'Check-in Reminder', message: 'Work hours start at 09:00 AM. Please mark your attendance on time.', type: 'check_in_reminder', is_read: false, created_at: new Date().toISOString() }
];

const auditLogs = [
  { id: 1, user_id: 1, action: 'system_init', details: 'HR Application backend database initialized', ip_address: '127.0.0.1', created_at: new Date().toISOString(), user: users[0] }
];

let todayAttendance = {
  id: 1,
  user_id: 3,
  date: new Date().toISOString().split('T')[0],
  check_in: new Date().toISOString(),
  check_out: null,
  working_hours: 5.5,
  overtime_hours: 0.0,
  status: 'present',
  is_late: false,
  notes: 'Checked in via Mobile App'
};

const sendJson = (res, status, data) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': '*'
  });
  res.end(JSON.stringify(data));
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': '*'
    });
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  let bodyStr = '';
  req.on('data', chunk => { bodyStr += chunk.toString(); });
  req.on('end', () => {
    let body = {};
    try { if (bodyStr) body = JSON.parse(bodyStr); } catch (e) {}

    // Auth header check
    const authHeader = req.headers['authorization'] || '';
    let currentUser = users[2]; // Default to employee
    if (authHeader.includes('token_1') || authHeader.includes('admin')) currentUser = users[0];
    else if (authHeader.includes('token_2') || authHeader.includes('tl')) currentUser = users[1];
    else if (authHeader.includes('token_3')) currentUser = users[2];

    // Auth Routes
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const { email, password } = body;
      const user = users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
      if (!user || user.password !== password) {
        return sendJson(res, 401, { detail: 'Invalid email or password' });
      }
      return sendJson(res, 200, {
        access_token: `token_${user.id}_jwt_secret_payload`,
        refresh_token: `refresh_${user.id}_secret`,
        token_type: 'bearer',
        user
      });
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      return sendJson(res, 200, currentUser);
    }

    if (pathname === '/api/auth/change-password' && req.method === 'POST') {
      return sendJson(res, 200, { message: 'Password changed successfully' });
    }

    if (pathname === '/api/auth/forgot-password' && req.method === 'POST') {
      return sendJson(res, 200, { message: 'Password reset link sent to your email' });
    }

    // Reports Routes
    if (pathname === '/api/reports/dashboard/admin') {
      return sendJson(res, 200, {
        total_employees: users.filter(u => u.role === 'employee').length,
        total_tls: users.filter(u => u.role === 'tl').length,
        total_departments: departments.length,
        present_today: 3,
        absent_today: 0,
        on_leave_today: 0,
        pending_leave_requests: leaves.filter(l => l.status === 'pending').length,
        monthly_attendance_percentage: 95.8
      });
    }

    if (pathname === '/api/reports/dashboard/tl') {
      return sendJson(res, 200, {
        team_count: 2,
        present_today: 2,
        absent_today: 0,
        on_leave_today: 0,
        pending_leave_requests: leaves.filter(l => l.status === 'pending').length
      });
    }

    if (pathname === '/api/reports/dashboard/employee') {
      return sendJson(res, 200, {
        today_status: todayAttendance ? todayAttendance.status : 'not_checked_in',
        check_in_time: todayAttendance && todayAttendance.check_in ? '09:00 AM' : null,
        check_out_time: todayAttendance && todayAttendance.check_out ? '06:00 PM' : null,
        working_hours_today: todayAttendance ? todayAttendance.working_hours : 0.0,
        monthly_present: 21,
        monthly_absent: 1,
        monthly_percentage: 95.4,
        leave_balance: { sick_days: 10, casual_days: 12, annual_days: 15, emergency_days: 5, maternity_days: 90, paternity_days: 15 },
        upcoming_holidays: holidays.slice(0, 3),
        unread_notifications: notifications.filter(n => !n.is_read).length
      });
    }

    if (pathname === '/api/reports/attendance/monthly') {
      return sendJson(res, 200, [
        { user_id: 3, employee_name: 'John Smith', employee_id: 'EMP003', department: 'Engineering', present: 21, absent: 1, percentage: 95.4 },
        { user_id: 4, employee_name: 'Jane Doe', employee_id: 'EMP004', department: 'Engineering', present: 22, absent: 0, percentage: 100.0 },
      ]);
    }

    if (pathname === '/api/reports/attendance/export') {
      return sendJson(res, 200, {
        report_type: 'Attendance Report (08/2026)',
        format: parsedUrl.query.format || 'pdf',
        generated_by: currentUser.full_name,
        total_records: 2,
        data: [
          { employee_id: 'EMP003', name: 'John Smith', present: 21, absent: 1, percentage: '95.4%' },
          { employee_id: 'EMP004', name: 'Jane Doe', present: 22, absent: 0, percentage: '100.0%' }
        ]
      });
    }

    if (pathname === '/api/reports/leaves/export') {
      return sendJson(res, 200, {
        report_type: 'Leave Report',
        format: parsedUrl.query.format || 'pdf',
        generated_by: currentUser.full_name,
        total_records: leaves.length,
        data: leaves
      });
    }

    // Attendance Routes
    if (pathname === '/api/attendance/today') {
      return sendJson(res, 200, todayAttendance);
    }

    if (pathname === '/api/attendance/check-in' && req.method === 'POST') {
      todayAttendance = {
        id: Date.now(),
        user_id: currentUser.id,
        date: new Date().toISOString().split('T')[0],
        check_in: new Date().toISOString(),
        check_out: null,
        working_hours: 0.1,
        overtime_hours: 0.0,
        status: 'present',
        is_late: false,
        notes: body.notes || 'Checked in via Mobile App'
      };
      return sendJson(res, 200, todayAttendance);
    }

    if (pathname === '/api/attendance/check-out' && req.method === 'POST') {
      if (todayAttendance) {
        todayAttendance.check_out = new Date().toISOString();
        todayAttendance.working_hours = 8.5;
      }
      return sendJson(res, 200, todayAttendance);
    }

    if (pathname === '/api/attendance/history') {
      return sendJson(res, 200, [
        todayAttendance,
        { id: 2, user_id: currentUser.id, date: '2026-08-01', check_in: '2026-08-01T09:00:00Z', check_out: '2026-08-01T18:00:00Z', working_hours: 9.0, overtime_hours: 1.0, status: 'present', is_late: false },
        { id: 3, user_id: currentUser.id, date: '2026-07-31', check_in: '2026-07-31T09:18:00Z', check_out: '2026-07-31T18:00:00Z', working_hours: 8.7, overtime_hours: 0.0, status: 'late', is_late: true }
      ]);
    }

    // Leaves Routes
    if (pathname === '/api/leaves/my' || pathname === '/api/leaves/pending' || pathname === '/api/leaves/all') {
      return sendJson(res, 200, leaves);
    }

    if (pathname === '/api/leaves/apply' && req.method === 'POST') {
      const newLeave = {
        id: leaves.length + 1,
        user_id: currentUser.id,
        leave_type: body.leave_type || 'casual',
        start_date: body.start_date,
        end_date: body.end_date,
        days: 2,
        reason: body.reason,
        status: 'pending',
        created_at: new Date().toISOString(),
        user: currentUser
      };
      leaves.unshift(newLeave);
      return sendJson(res, 200, newLeave);
    }

    if (pathname === '/api/leaves/balance') {
      return sendJson(res, 200, { sick_days: 10, casual_days: 12, annual_days: 15, emergency_days: 5, maternity_days: 90, paternity_days: 15 });
    }

    if (pathname.startsWith('/api/leaves/') && pathname.endsWith('/review') && req.method === 'PUT') {
      const parts = pathname.split('/');
      const id = Number(parts[3]);
      const leave = leaves.find(l => l.id === id);
      if (leave) {
        leave.status = body.status === 'approved' ? 'approved' : 'rejected';
        leave.admin_comment = body.comment;
      }
      return sendJson(res, 200, leave || leaves[0]);
    }

    // Salary & Payslip Routes
    if (pathname === '/api/salary/summary') {
      return sendJson(res, 200, {
        total_employees: users.filter(u => u.role === 'employee').length,
        total_payroll: 345000,
        average_salary: 86250,
        min_salary: 80000,
        max_salary: 150000
      });
    }

    if (pathname === '/api/salary/increments') {
      return sendJson(res, 200, increments);
    }

    if (pathname === '/api/salary/increment' && req.method === 'POST') {
      const emp = users.find(u => u.id === Number(body.user_id));
      const prev = emp ? emp.salary : 80000;
      const newSal = Number(body.new_salary);
      const incAmt = newSal - prev;
      const pct = Math.round((incAmt / prev) * 10000) / 100;
      const rec = {
        id: increments.length + 1,
        user_id: Number(body.user_id),
        previous_salary: prev,
        new_salary: newSal,
        increment_amount: incAmt,
        increment_percentage: pct,
        effective_date: body.effective_date,
        reason: body.reason,
        performance_rating: body.performance_rating || 'Meets Expectations',
        status: 'approved',
        approved_by: currentUser.id,
        created_at: new Date().toISOString(),
        user: emp || users[2]
      };
      if (emp) emp.salary = newSal;
      increments.unshift(rec);
      return sendJson(res, 200, rec);
    }

    if (pathname === '/api/salary/recommend' && req.method === 'POST') {
      const emp = users.find(u => u.id === Number(body.user_id));
      const prev = emp ? emp.salary : 80000;
      const recSal = Number(body.recommended_salary);
      const incAmt = recSal - prev;
      const pct = Math.round((incAmt / prev) * 10000) / 100;
      const rec = {
        id: increments.length + 1,
        user_id: Number(body.user_id),
        previous_salary: prev,
        new_salary: recSal,
        increment_amount: incAmt,
        increment_percentage: pct,
        effective_date: body.effective_date,
        reason: body.reason,
        performance_rating: body.performance_rating || 'Exceeds Expectations',
        status: 'pending_approval',
        recommended_by: currentUser.id,
        created_at: new Date().toISOString(),
        user: emp || users[2],
        recommender: currentUser
      };
      increments.unshift(rec);
      return sendJson(res, 200, rec);
    }

    if (pathname.startsWith('/api/salary/increments/') && pathname.endsWith('/review') && req.method === 'PUT') {
      const parts = pathname.split('/');
      const id = Number(parts[4]);
      const inc = increments.find(i => i.id === id);
      if (inc) {
        inc.status = body.action === 'approved' ? 'approved' : 'rejected';
        if (body.action === 'approved') {
          const emp = users.find(u => u.id === inc.user_id);
          if (emp) emp.salary = inc.new_salary;
        }
      }
      return sendJson(res, 200, inc || increments[0]);
    }

    if (pathname === '/api/salary/payslip') {
      const gross = currentUser.salary || 80000;
      const basic = Math.round(gross * 0.5);
      const hra = Math.round(gross * 0.3);
      const special = Math.round(gross * 0.2);
      const pf = Math.round(basic * 0.12);
      const tax = gross > 50000 ? Math.round(gross * 0.10) : 0;
      const totalDed = pf + tax;
      return sendJson(res, 200, {
        employee_name: currentUser.full_name,
        employee_id: currentUser.employee_id || `EMP${currentUser.id}`,
        designation: currentUser.designation || 'Software Engineer',
        department: currentUser.department ? currentUser.department.name : 'Engineering',
        month: 'August',
        year: 2026,
        basic_salary: basic,
        hra,
        special_allowance: special,
        gross_salary: gross,
        pf_deduction: pf,
        tax_deduction: tax,
        total_deductions: totalDed,
        net_salary: gross - totalDed
      });
    }

    if (pathname === '/api/salary/export') {
      return sendJson(res, 200, {
        report_type: 'Salary Payroll Report',
        format: parsedUrl.query.format || 'pdf',
        generated_at: new Date().toISOString(),
        total_count: users.length,
        data: users.map(u => ({
          employee_id: u.employee_id,
          name: u.full_name,
          role: u.role,
          monthly_salary: u.salary,
          net_salary: Math.round(u.salary * 0.82)
        }))
      });
    }

    // Users, Departments, Holidays, Notifications, Audit & Settings Routes
    if (pathname === '/api/users') return sendJson(res, 200, users);
    if (pathname.startsWith('/api/users/') && req.method === 'PUT') {
      const parts = pathname.split('/');
      const id = Number(parts[3]);
      const user = users.find(u => u.id === id);
      if (user) {
        if (body.full_name) user.full_name = body.full_name;
        if (body.phone) user.phone = body.phone;
        if (body.address) user.address = body.address;
      }
      return sendJson(res, 200, user || currentUser);
    }
    if (pathname === '/api/departments') return sendJson(res, 200, departments);
    if (pathname === '/api/holidays' || pathname === '/api/holidays/upcoming') return sendJson(res, 200, holidays);
    if (pathname === '/api/notifications') return sendJson(res, 200, notifications);
    if (pathname === '/api/notifications/unread-count') return sendJson(res, 200, { count: notifications.filter(n => !n.is_read).length });
    if (pathname === '/api/audit') return sendJson(res, 200, auditLogs);
    if (pathname === '/api/settings') return sendJson(res, 200, {
      company_name: 'TechCorp IT Solutions',
      work_start_time: '09:00',
      work_end_time: '18:00',
      late_threshold_minutes: 15,
      half_day_hours: 4.0,
      working_days: 'Mon,Tue,Wed,Thu,Fri',
      timezone: 'Asia/Kolkata'
    });

    // Default fallback
    return sendJson(res, 200, { status: 'ok', message: 'HR Application API Server running' });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`HR Application Backend API Server listening on 0.0.0.0:${PORT}`);
});

