import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { holidaysAPI, leavesAPI } from '../../api';
import Header from '../../components/Header';
import GlassCard from '../../components/GlassCard';
import { Spacing, Radius } from '../../theme';

export default function TeamCalendarScreen({ navigation }) {
  const { colors } = useTheme();
  const [holidays, setHolidays] = useState([]);
  const [approvedLeaves, setApprovedLeaves] = useState([]);

  useEffect(() => {
    Promise.all([
      holidaysAPI.list(new Date().getFullYear()),
      leavesAPI.all({ status: 'approved' }),
    ]).then(([hRes, lRes]) => {
      setHolidays(hRes.data);
      setApprovedLeaves(lRes.data);
    });
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Team Calendar" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🎉 Holidays {new Date().getFullYear()}</Text>
        <GlassCard style={{ marginBottom: Spacing.base }}>
          {holidays.length === 0 && <Text style={[styles.empty, { color: colors.textSecondary }]}>No holidays found</Text>}
          {holidays.map((h, i) => (
            <View key={h.id} style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.divider }]}>
              <View style={[styles.dot, { backgroundColor: colors.success }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.text }]}>{h.name}</Text>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {new Date(h.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}
                </Text>
              </View>
              {h.is_recurring && <Text style={[styles.recurBadge, { color: colors.success, backgroundColor: colors.success + '20' }]}>Annual</Text>}
            </View>
          ))}
        </GlassCard>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>🏖️ Team on Leave</Text>
        <GlassCard>
          {approvedLeaves.length === 0 && <Text style={[styles.empty, { color: colors.textSecondary }]}>No approved leaves</Text>}
          {approvedLeaves.slice(0, 15).map((l, i) => (
            <View key={l.id} style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.divider }]}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.text }]}>{l.user?.full_name}</Text>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {new Date(l.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {new Date(l.end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {l.leave_type}
                </Text>
              </View>
            </View>
          ))}
        </GlassCard>
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: Spacing.base },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: Spacing.sm, marginTop: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  name: { fontSize: 14, fontWeight: '600' },
  date: { fontSize: 12, marginTop: 2 },
  recurBadge: { fontSize: 10, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  empty: { fontSize: 13, padding: Spacing.sm },
});
