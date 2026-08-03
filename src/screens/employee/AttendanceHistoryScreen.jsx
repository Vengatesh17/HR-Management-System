import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { attendanceAPI } from '../../api';
import Header from '../../components/Header';
import AttendanceBadge from '../../components/AttendanceBadge';
import { Spacing, Radius } from '../../theme';

export default function AttendanceHistoryScreen({ navigation }) {
  const { colors } = useTheme();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);

  const now = new Date();

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
      const [histRes, sumRes] = await Promise.all([
        attendanceAPI.history({ start_date: startDate, end_date: endDate }),
        attendanceAPI.monthlySummary(now.getFullYear(), now.getMonth() + 1),
      ]);
      setRecords(histRes.data);
      setSummary(sumRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderRecord = ({ item }) => (
    <View style={[styles.record, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
      <View style={styles.recordLeft}>
        <Text style={[styles.recordDate, { color: colors.text }]}>
          {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', weekday: 'short' })}
        </Text>
        <AttendanceBadge status={item.status} size="sm" />
      </View>
      <View style={styles.recordRight}>
        <Text style={[styles.timeText, { color: colors.textSecondary }]}>
          {item.check_in ? new Date(item.check_in).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--'} →{' '}
          {item.check_out ? new Date(item.check_out).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--'}
        </Text>
        <Text style={[styles.hoursText, { color: colors.primary }]}>{item.working_hours}h {item.overtime_hours > 0 ? `(+${item.overtime_hours}h OT)` : ''}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Attendance History" onBack={() => navigation.goBack()} />
      {summary && (
        <View style={[styles.summaryBar, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
          {[
            { label: 'Present', value: summary.present, color: colors.success },
            { label: 'Late', value: summary.late, color: colors.warning },
            { label: 'Absent', value: summary.absent, color: colors.danger },
            { label: '%', value: `${summary.attendance_percentage}%`, color: colors.primary },
          ].map(s => (
            <View key={s.label} style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>{s.label}</Text>
            </View>
          ))}
        </View>
      )}
      <FlatList
        data={records}
        keyExtractor={item => String(item.id)}
        renderItem={renderRecord}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No attendance records found</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  summaryBar: { flexDirection: 'row', justifyContent: 'space-around', padding: Spacing.md, borderBottomWidth: 1 },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 20, fontWeight: '800' },
  summaryLabel: { fontSize: 11 },
  list: { padding: Spacing.base, gap: Spacing.sm },
  record: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: Radius.md, borderWidth: 1, padding: 14 },
  recordLeft: { gap: 6 },
  recordDate: { fontSize: 14, fontWeight: '600' },
  recordRight: { alignItems: 'flex-end' },
  timeText: { fontSize: 12, marginBottom: 4 },
  hoursText: { fontSize: 13, fontWeight: '700' },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 14 },
});
