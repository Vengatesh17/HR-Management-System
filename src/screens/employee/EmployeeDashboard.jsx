import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, StatusBar } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { reportsAPI, attendanceAPI } from '../../api';
import StatCard from '../../components/StatCard';
import GlassCard from '../../components/GlassCard';
import AttendanceBadge from '../../components/AttendanceBadge';
import LoadingScreen from '../../components/LoadingScreen';
import { Spacing, Radius, Typography } from '../../theme';

export default function EmployeeDashboard({ navigation }) {
  const { colors, toggleTheme, isDark } = useTheme();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [todayAtt, setTodayAtt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [dashRes, todayRes] = await Promise.all([
        reportsAPI.employeeDashboard(),
        attendanceAPI.today(),
      ]);
      setStats(dashRes.data);
      setTodayAtt(todayRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen message="Loading your dashboard..." />;

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />

      {/* Top Bar */}
      <View style={[styles.topBar, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>{greeting} 👋</Text>
          <Text style={[styles.userName, { color: colors.text }]}>{user?.full_name?.split(' ')[0]}</Text>
        </View>
        <View style={styles.topRight}>
          <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>🔔</Text>
            {(stats?.unread_notifications || 0) > 0 && (
              <View style={[styles.badge, { backgroundColor: colors.danger }]}>
                <Text style={styles.badgeText}>{stats.unread_notifications}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarBtn}>
            <Text style={styles.avatarText}>{user?.full_name?.[0] || 'U'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />}
        contentContainerStyle={styles.content}
      >
        {/* Today's Status Card */}
        <GlassCard style={[styles.checkCard, { borderColor: colors.primary + '40' }]}>
          <View style={styles.checkHeader}>
            <View>
              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </Text>
              <Text style={[styles.checkTitle, { color: colors.text }]}>Today's Attendance</Text>
            </View>
            <AttendanceBadge status={stats?.today_status || 'not_checked_in'} />
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeBox}>
              <Text style={[styles.timeLabel, { color: colors.textMuted }]}>Check In</Text>
              <Text style={[styles.timeValue, { color: colors.success }]}>{stats?.check_in_time || '--:--'}</Text>
            </View>
            <View style={[styles.timeDivider, { backgroundColor: colors.divider }]} />
            <View style={styles.timeBox}>
              <Text style={[styles.timeLabel, { color: colors.textMuted }]}>Check Out</Text>
              <Text style={[styles.timeValue, { color: colors.danger }]}>{stats?.check_out_time || '--:--'}</Text>
            </View>
            <View style={[styles.timeDivider, { backgroundColor: colors.divider }]} />
            <View style={styles.timeBox}>
              <Text style={[styles.timeLabel, { color: colors.textMuted }]}>Hours</Text>
              <Text style={[styles.timeValue, { color: colors.primary }]}>{stats?.working_hours_today || 0}h</Text>
            </View>
          </View>

          <View style={styles.checkBtns}>
            {!todayAtt?.check_in ? (
              <TouchableOpacity
                style={[styles.checkBtn, { backgroundColor: colors.success }]}
                onPress={() => navigation.navigate('CheckInOut')}
              >
                <Text style={styles.checkBtnText}>🟢  Check In</Text>
              </TouchableOpacity>
            ) : !todayAtt?.check_out ? (
              <TouchableOpacity
                style={[styles.checkBtn, { backgroundColor: colors.danger }]}
                onPress={() => navigation.navigate('CheckInOut')}
              >
                <Text style={styles.checkBtnText}>🔴  Check Out</Text>
              </TouchableOpacity>
            ) : (
              <View style={[styles.checkBtn, { backgroundColor: colors.success + '30' }]}>
                <Text style={[styles.checkBtnText, { color: colors.success }]}>✅  Completed for today</Text>
              </View>
            )}
          </View>
        </GlassCard>

        {/* Monthly Stats */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>This Month</Text>
        <View style={styles.statsRow}>
          <StatCard icon="✅" label="Present" value={stats?.monthly_present || 0} color={colors.success} />
          <View style={{ width: Spacing.sm }} />
          <StatCard icon="❌" label="Absent" value={stats?.monthly_absent || 0} color={colors.danger} />
          <View style={{ width: Spacing.sm }} />
          <StatCard icon="📊" label="Attendance" value={`${stats?.monthly_percentage || 0}%`} color={colors.primary} />
        </View>

        {/* Leave Balance */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Leave Balance</Text>
        <GlassCard>
          <View style={styles.leaveGrid}>
            {[
              { type: 'Sick', val: stats?.leave_balance?.sick_days, icon: '🤒', color: colors.danger },
              { type: 'Casual', val: stats?.leave_balance?.casual_days, icon: '😎', color: colors.accent },
              { type: 'Annual', val: stats?.leave_balance?.annual_days, icon: '🏖️', color: colors.success },
              { type: 'Emergency', val: stats?.leave_balance?.emergency_days, icon: '🚨', color: colors.warning },
            ].map(item => (
              <View key={item.type} style={styles.leaveItem}>
                <Text style={styles.leaveIcon}>{item.icon}</Text>
                <Text style={[styles.leaveVal, { color: item.color }]}>{item.val ?? 0}</Text>
                <Text style={[styles.leaveType, { color: colors.textSecondary }]}>{item.type}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity
            style={[styles.applyLeaveBtn, { backgroundColor: colors.primary + '20', borderColor: colors.primary + '40' }]}
            onPress={() => navigation.navigate('LeaveRequest')}
          >
            <Text style={[styles.applyLeaveBtnText, { color: colors.primary }]}>+ Apply for Leave</Text>
          </TouchableOpacity>
        </GlassCard>

        {/* Upcoming Holidays */}
        {(stats?.upcoming_holidays?.length > 0) && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Upcoming Holidays</Text>
            <GlassCard>
              {stats.upcoming_holidays.map((h, i) => (
                <View key={h.id} style={[styles.holidayRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.divider }]}>
                  <View style={[styles.holidayDot, { backgroundColor: colors.accent }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.holidayName, { color: colors.text }]}>{h.name}</Text>
                    <Text style={[styles.holidayDate, { color: colors.textSecondary }]}>
                      {new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </Text>
                  </View>
                  {h.is_recurring && <Text style={[styles.recurringBadge, { color: colors.accent, backgroundColor: colors.accent + '20' }]}>Annual</Text>}
                </View>
              ))}
            </GlassCard>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: 12, paddingTop: 48, borderBottomWidth: 1 },
  greeting: { fontSize: 12, fontWeight: '500' },
  userName: { fontSize: 20, fontWeight: '800' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { padding: 6, position: 'relative' },
  iconBtnText: { fontSize: 20 },
  badge: { position: 'absolute', top: 2, right: 2, width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  avatarBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  content: { padding: Spacing.base, paddingTop: Spacing.lg },
  checkCard: { marginBottom: Spacing.base },
  checkHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  dateText: { fontSize: 12, marginBottom: 2 },
  checkTitle: { fontSize: 16, fontWeight: '700' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginBottom: Spacing.md },
  timeBox: { alignItems: 'center', flex: 1 },
  timeLabel: { fontSize: 11, marginBottom: 4 },
  timeValue: { fontSize: 18, fontWeight: '700' },
  timeDivider: { width: 1, height: 36 },
  checkBtns: {},
  checkBtn: { borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  checkBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: Spacing.sm, marginTop: Spacing.md },
  statsRow: { flexDirection: 'row', marginBottom: Spacing.base },
  leaveGrid: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.md },
  leaveItem: { alignItems: 'center' },
  leaveIcon: { fontSize: 22, marginBottom: 4 },
  leaveVal: { fontSize: 22, fontWeight: '800' },
  leaveType: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  applyLeaveBtn: { borderRadius: Radius.md, borderWidth: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  applyLeaveBtnText: { fontWeight: '700', fontSize: 14 },
  holidayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  holidayDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  holidayName: { fontWeight: '600', fontSize: 14 },
  holidayDate: { fontSize: 12, marginTop: 2 },
  recurringBadge: { fontSize: 10, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
});
