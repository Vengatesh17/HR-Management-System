import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, StatusBar } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { reportsAPI } from '../../api';
import StatCard from '../../components/StatCard';
import GlassCard from '../../components/GlassCard';
import LoadingScreen from '../../components/LoadingScreen';
import { Spacing, Radius } from '../../theme';

export default function AdminDashboard({ navigation }) {
  const { colors, toggleTheme, isDark } = useTheme();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await reportsAPI.adminDashboard();
      setStats(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen message="Loading admin dashboard..." />;

  const quickActions = [
    { icon: '👤', label: 'Employees', sub: `${stats?.total_employees || 0} active`, screen: 'EmployeeManagement', color: colors.primary },
    { icon: '🏢', label: 'Departments', sub: `${stats?.total_departments || 0} teams`, screen: 'DepartmentManagement', color: colors.secondary },
    { icon: '📋', label: 'Leave Requests', sub: `${stats?.pending_leave_requests || 0} pending`, screen: 'LeaveManagement', color: colors.warning },
    { icon: '📊', label: 'Reports', sub: 'Attendance & leave', screen: 'AttendanceReports', color: colors.accent },
    { icon: '🎉', label: 'Holidays', sub: 'Manage calendar', screen: 'HolidayManagement', color: colors.success },
    { icon: '🔔', label: 'Notifications', sub: 'Send alerts', screen: 'NotificationCenter', color: colors.danger },
    { icon: '💰', label: 'Salary', sub: 'Increments & payroll', screen: 'SalaryManagement', color: '#8B5CF6' },
    { icon: '📜', label: 'Audit Logs', sub: 'Activity history', screen: 'AuditLogs', color: colors.textSecondary },
    { icon: '⚙️', label: 'Settings', sub: 'Company config', screen: 'CompanySettings', color: colors.textMuted },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />

      <View style={[styles.topBar, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
        <View>
          <Text style={[styles.role, { color: colors.primary }]}>Super Admin</Text>
          <Text style={[styles.name, { color: colors.text }]}>{user?.full_name}</Text>
        </View>
        <View style={styles.topRight}>
          <TouchableOpacity onPress={() => navigation.navigate('NotificationCenter')} style={styles.iconBtn}>
            <Text style={{ fontSize: 22 }}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn}>
            <Text style={{ fontSize: 22 }}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={logout} style={styles.iconBtn}>
            <Text style={{ fontSize: 22 }}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* KPI Row */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Overview</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatCard icon="👥" label="Employees" value={stats?.total_employees || 0} color={colors.primary} />
            <View style={{ width: Spacing.sm }} />
            <StatCard icon="✅" label="Present" value={stats?.present_today || 0} color={colors.success} />
            <View style={{ width: Spacing.sm }} />
            <StatCard icon="❌" label="Absent" value={stats?.absent_today || 0} color={colors.danger} />
          </View>
          <View style={{ height: Spacing.sm }} />
          <View style={styles.statsRow}>
            <StatCard icon="🏖️" label="On Leave" value={stats?.on_leave_today || 0} color={colors.accent} />
            <View style={{ width: Spacing.sm }} />
            <StatCard icon="⏳" label="Pending" value={stats?.pending_leave_requests || 0} color={colors.warning} onPress={() => navigation.navigate('LeaveManagement')} />
            <View style={{ width: Spacing.sm }} />
            <StatCard icon="📊" label="Attendance" value={`${stats?.monthly_attendance_percentage || 0}%`} color={colors.secondary} sub="This month" />
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Management</Text>
        <GlassCard style={{ padding: 0 }}>
          {quickActions.map((item, i) => (
            <TouchableOpacity
              key={item.screen}
              onPress={() => navigation.navigate(item.screen)}
              style={[styles.actionRow, { borderBottomColor: colors.divider }, i === quickActions.length - 1 && { borderBottomWidth: 0 }]}
            >
              <View style={[styles.actionIcon, { backgroundColor: item.color + '20' }]}>
                <Text style={{ fontSize: 20 }}>{item.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionLabel, { color: colors.text }]}>{item.label}</Text>
                <Text style={[styles.actionSub, { color: colors.textSecondary }]}>{item.sub}</Text>
              </View>
              <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
            </TouchableOpacity>
          ))}
        </GlassCard>
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: 12, paddingTop: 48, borderBottomWidth: 1 },
  role: { fontSize: 12, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' },
  name: { fontSize: 20, fontWeight: '800' },
  topRight: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 6 },
  content: { padding: Spacing.base },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: Spacing.md, marginTop: Spacing.sm },
  statsGrid: { marginBottom: Spacing.base },
  statsRow: { flexDirection: 'row' },
  actionRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1, gap: 12 },
  actionIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 15, fontWeight: '600' },
  actionSub: { fontSize: 12, marginTop: 2 },
  chevron: { fontSize: 22, fontWeight: '300' },
});
