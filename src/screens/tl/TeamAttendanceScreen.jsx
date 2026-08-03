import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { attendanceAPI, usersAPI } from '../../api';
import Header from '../../components/Header';
import AttendanceBadge from '../../components/AttendanceBadge';
import { Spacing, Radius } from '../../theme';

export default function TeamAttendanceScreen({ navigation }) {
  const { colors } = useTheme();
  const [records, setRecords] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const [attRes, usersRes] = await Promise.all([
        attendanceAPI.team(),
        usersAPI.list({ role: 'employee' }),
      ]);
      setRecords(attRes.data);
      setTeamMembers(usersRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  // Merge users with attendance
  const merged = teamMembers.map(m => {
    const att = records.find(r => r.user_id === m.id);
    return { ...m, attendance: att };
  });

  const renderItem = ({ item }) => (
    <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <Text style={styles.avatarText}>{item.full_name[0]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.empName, { color: colors.text }]}>{item.full_name}</Text>
        <Text style={[styles.empId, { color: colors.textMuted }]}>{item.designation || item.employee_id}</Text>
      </View>
      <View style={styles.rightCol}>
        <AttendanceBadge status={item.attendance?.status || 'absent'} size="sm" />
        {item.attendance?.check_in && (
          <Text style={[styles.timeText, { color: colors.textSecondary }]}>
            {new Date(item.attendance.check_in).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </Text>
        )}
      </View>
    </View>
  );

  const present = merged.filter(m => ['present', 'late'].includes(m.attendance?.status)).length;
  const absent = merged.filter(m => !m.attendance || m.attendance.status === 'absent').length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Team Attendance" subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })} onBack={() => navigation.goBack()} />
      <View style={[styles.summary, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
        {[
          { label: 'Present', value: present, color: colors.success },
          { label: 'Absent', value: absent, color: colors.danger },
          { label: 'Total', value: teamMembers.length, color: colors.primary },
        ].map(s => (
          <View key={s.label} style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: s.color }]}>{s.value}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>{s.label}</Text>
          </View>
        ))}
      </View>
      <FlatList
        data={merged}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No team members found</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  summary: { flexDirection: 'row', justifyContent: 'space-around', padding: Spacing.md, borderBottomWidth: 1 },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 22, fontWeight: '800' },
  summaryLabel: { fontSize: 11 },
  list: { padding: Spacing.base, gap: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md, borderWidth: 1, padding: 12, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  empName: { fontSize: 14, fontWeight: '600' },
  empId: { fontSize: 12, marginTop: 2 },
  rightCol: { alignItems: 'flex-end', gap: 4 },
  timeText: { fontSize: 11 },
  empty: { textAlign: 'center', marginTop: 40 },
});
