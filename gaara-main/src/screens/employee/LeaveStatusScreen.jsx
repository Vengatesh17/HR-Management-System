import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { leavesAPI } from '../../api';
import Header from '../../components/Header';
import { Spacing, Radius } from '../../theme';

const STATUS_COLORS = {
  pending: '#F59E0B',
  tl_approved: '#06B6D4',
  tl_rejected: '#EF4444',
  approved: '#10B981',
  rejected: '#EF4444',
};

const STATUS_LABELS = {
  pending: 'Pending',
  tl_approved: 'TL Approved',
  tl_rejected: 'TL Rejected',
  approved: 'Approved ✅',
  rejected: 'Rejected ❌',
};

export default function LeaveStatusScreen({ navigation }) {
  const { colors } = useTheme();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leavesAPI.myLeaves().then(r => setLeaves(r.data)).finally(() => setLoading(false));
  }, []);

  const renderLeave = ({ item }) => {
    const statusColor = STATUS_COLORS[item.status] || colors.textMuted;
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder, borderLeftColor: statusColor, borderLeftWidth: 4 }]}>
        <View style={styles.cardTop}>
          <Text style={[styles.leaveType, { color: colors.text }]}>{item.leave_type.charAt(0).toUpperCase() + item.leave_type.slice(1)} Leave</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '25' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{STATUS_LABELS[item.status]}</Text>
          </View>
        </View>
        <Text style={[styles.dates, { color: colors.textSecondary }]}>
          📅 {new Date(item.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {new Date(item.end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} ({item.days} day{item.days !== 1 ? 's' : ''})
        </Text>
        <Text style={[styles.reason, { color: colors.textSecondary }]} numberOfLines={2}>{item.reason}</Text>
        {item.tl_comment && <Text style={[styles.comment, { color: colors.textMuted }]}>TL: {item.tl_comment}</Text>}
        {item.admin_comment && <Text style={[styles.comment, { color: colors.textMuted }]}>Admin: {item.admin_comment}</Text>}
        <Text style={[styles.applied, { color: colors.textMuted }]}>Applied: {new Date(item.created_at).toLocaleDateString('en-IN')}</Text>
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Leave Status" onBack={() => navigation.goBack()} rightAction={() => navigation.navigate('LeaveRequest')} rightLabel="+ Apply" />
      <FlatList
        data={leaves}
        keyExtractor={item => String(item.id)}
        renderItem={renderLeave}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No leave applications found</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: Spacing.base, gap: Spacing.sm },
  card: { borderRadius: Radius.md, borderWidth: 1, padding: 14, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  leaveType: { fontSize: 15, fontWeight: '700' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
  dates: { fontSize: 13, marginBottom: 4 },
  reason: { fontSize: 13, marginBottom: 4 },
  comment: { fontSize: 12, fontStyle: 'italic', marginTop: 4 },
  applied: { fontSize: 11, marginTop: 6 },
  empty: { textAlign: 'center', marginTop: 40 },
});
