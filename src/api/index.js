import api from './client';

// Auth
export const authAPI = {
  login: (email, password, remember_me) => api.post('/api/auth/login', { email, password, remember_me }),
  refresh: (refresh_token) => api.post('/api/auth/refresh', { refresh_token }),
  me: () => api.get('/api/auth/me'),
  changePassword: (current_password, new_password) => api.post('/api/auth/change-password', { current_password, new_password }),
  forgotPassword: (email) => api.post('/api/auth/forgot-password', { email }),
};

// Users
export const usersAPI = {
  list: (params) => api.get('/api/users', { params }),
  get: (id) => api.get(`/api/users/${id}`),
  create: (data) => api.post('/api/users', data),
  update: (id, data) => api.put(`/api/users/${id}`, data),
  deactivate: (id) => api.delete(`/api/users/${id}`),
  activate: (id) => api.post(`/api/users/${id}/activate`),
  resetPassword: (id, password) => api.post(`/api/users/${id}/reset-password`, { password }),
};

// Attendance
export const attendanceAPI = {
  checkIn: (notes) => api.post('/api/attendance/check-in', { notes }),
  checkOut: (notes) => api.post('/api/attendance/check-out', { notes }),
  today: () => api.get('/api/attendance/today'),
  history: (params) => api.get('/api/attendance/history', { params }),
  team: (params) => api.get('/api/attendance/team', { params }),
  monthlySummary: (year, month, user_id) => api.get('/api/attendance/monthly-summary', { params: { year, month, user_id } }),
};

// Leaves
export const leavesAPI = {
  apply: (data) => api.post('/api/leaves/apply', data),
  myLeaves: (params) => api.get('/api/leaves/my', { params }),
  balance: () => api.get('/api/leaves/balance'),
  pending: () => api.get('/api/leaves/pending'),
  all: (params) => api.get('/api/leaves/all', { params }),
  review: (id, status, comment) => api.put(`/api/leaves/${id}/review`, { status, comment }),
};

// Departments
export const departmentsAPI = {
  list: () => api.get('/api/departments'),
  create: (data) => api.post('/api/departments', data),
  update: (id, data) => api.put(`/api/departments/${id}`, data),
  delete: (id) => api.delete(`/api/departments/${id}`),
};

// Holidays
export const holidaysAPI = {
  list: (year) => api.get('/api/holidays', { params: { year } }),
  upcoming: () => api.get('/api/holidays/upcoming'),
  create: (data) => api.post('/api/holidays', data),
  update: (id, data) => api.put(`/api/holidays/${id}`, data),
  delete: (id) => api.delete(`/api/holidays/${id}`),
};

// Notifications
export const notificationsAPI = {
  list: () => api.get('/api/notifications'),
  unreadCount: () => api.get('/api/notifications/unread-count'),
  markRead: (id) => api.put(`/api/notifications/${id}/read`),
  markAllRead: () => api.put('/api/notifications/read-all'),
  send: (data) => api.post('/api/notifications/send', data),
};

// Reports
export const reportsAPI = {
  adminDashboard: () => api.get('/api/reports/dashboard/admin'),
  tlDashboard: () => api.get('/api/reports/dashboard/tl'),
  employeeDashboard: () => api.get('/api/reports/dashboard/employee'),
  monthlyAttendance: (year, month, department_id) => api.get('/api/reports/attendance/monthly', { params: { year, month, department_id } }),
  exportAttendance: (year, month, format = 'pdf') => api.get('/api/reports/attendance/export', { params: { year, month, format } }),
  exportLeaves: (format = 'pdf') => api.get('/api/reports/leaves/export', { params: { format } }),
};

// Salary
export const salaryAPI = {
  increments: (user_id, status) => api.get('/api/salary/increments', { params: { user_id, status } }),
  addIncrement: (data) => api.post('/api/salary/increment', data),
  recommendIncrement: (data) => api.post('/api/salary/recommend', data),
  reviewIncrement: (id, action, admin_notes) => api.put(`/api/salary/increments/${id}/review`, { action, admin_notes }),
  payslip: (params) => api.get('/api/salary/payslip', { params }),
  summary: () => api.get('/api/salary/summary'),
  exportSalary: (format = 'pdf') => api.get('/api/salary/export', { params: { format } }),
};


// Audit
export const auditAPI = {
  list: (params) => api.get('/api/audit', { params }),
};

// Settings
export const settingsAPI = {
  get: () => api.get('/api/settings'),
  update: (data) => api.put('/api/settings', data),
};
