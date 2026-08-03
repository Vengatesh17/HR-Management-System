import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, StatusBar } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { reportsAPI } from '../../api';
import StatCard from '../../components/StatCard';
import GlassCard from '../../components/GlassCard';
import LoadingScreen from '../../components/LoadingScreen';
import { Spacing, Radius } from '../../theme';

export default function TLDashboard({ navigation }) {
  const { colors, toggleTheme, isDark } = useTheme();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await reportsAPI.tlDashboard();
      setStats(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen message="Loading team dashboard..." />;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />
      <View style={[styles.topBar, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
        <View>
          <Text style={[styles.role, { color: colors.primary }]}>Team Leader</Text>
          <Text style={[styles.name, { color: colors.text }]}>{user?.full_name}</Text>
        </View>
        <View style={styles.topRight}>
          <TouchableOpacity onPress={() => navigation.navigate('TeamNotifications')} style={styles.iconBtn}>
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
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Team Overview</Text>
        <View style={styles.statsRow}>
          <StatCard icon="👥" label="Team Size" value={stats?.team_count || 0} color={colors.primary} />
          <View style={{ width: Spacing.sm }} />
          <StatCard icon="✅" label="Present" value={stats?.present_today || 0} color={colors.success} />
          <View style={{ width: Spacing.sm }} />
          <StatCard icon="❌" label="Absent" value={stats?.absent_today || 0} color={colors.danger} />
        </View>
        <View style={styles.statsRow}>
          <StatCard icon="🏖️" label="On Leave" value={stats?.on_leave_today || 0} color={colors.accent} />
          <View style={{ width: Spacing.sm }} />
          <StatCard icon="⏳" label="Pending Leaves" value={stats?.pending_leave_requests || 0} color={colors.warning} onPress={() => navigation.navigate('LeaveApprovals')} />
          <View style={{ width: Spacing.sm }} />
          <View style={{ flex: 1 }} />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
        <GlassCard>
          {[
            { icon: '📋', label: 'Team Attendance', sub: "View today's attendance", screen: 'TeamAttendance' },
            { icon: '✅', label: 'Leave Approvals', sub: `${stats?.pending_leave_requests || 0} pending requests`, screen: 'LeaveApprovals' },
            { icon: '📅', label: 'Team Calendar', sub: 'View leave & events', screen: 'TeamCalendar' },
            { icon: '📊', label: 'Attendance Reports', sub: 'Monthly reports', screen: 'TeamReports' },
          ].map((item, i) => (
            <TouchableOpacity
              key={item.screen}
              onPress={() => navigation.navigate(item.screen)}
              style={[styles.quickAction, i > 0 && { borderTopWidth: 1, borderTopColor: colors.divider }]}
            >
              <Text style={styles.quickIcon}>{item.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.quickLabel, { color: colors.text }]}>{item.label}</Text>
                <Text style={[styles.quickSub, { color: colors.textSecondary }]}>{item.sub}</Text>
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
  role: { fontSize: 12, fontWeight: '600', letterSpacing: 1 },
  name: { fontSize: 20, fontWeight: '800' },
  topRight: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 6 },
  content: { padding: Spacing.base },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginVertical: Spacing.md },
  statsRow: { flexDirection: 'row', marginBottom: Spacing.sm },
  quickAction: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12 },
  quickIcon: { fontSize: 24, width: 36 },
  quickLabel: { fontSize: 15, fontWeight: '600' },
  quickSub: { fontSize: 12, marginTop: 2 },
  chevron: { fontSize: 22, fontWeight: '300' },
});
