import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const STATUS_CONFIG = {
  present: { label: 'Present', icon: '✅' },
  late: { label: 'Late', icon: '⏰' },
  absent: { label: 'Absent', icon: '❌' },
  half_day: { label: 'Half Day', icon: '🌓' },
  holiday: { label: 'Holiday', icon: '🎉' },
  not_checked_in: { label: 'Not Checked In', icon: '⏳' },
  on_leave: { label: 'On Leave', icon: '🏖️' },
};

export default function AttendanceBadge({ status, size = 'md' }) {
  const { colors } = useTheme();
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.absent;

  const bgMap = {
    present: colors.success + '22',
    late: colors.warning + '22',
    absent: colors.danger + '22',
    half_day: colors.accent + '22',
    holiday: colors.secondary + '22',
    not_checked_in: colors.textMuted + '22',
    on_leave: colors.primary + '22',
  };
  const textMap = {
    present: colors.success,
    late: colors.warning,
    absent: colors.danger,
    half_day: colors.accent,
    holiday: colors.secondary,
    not_checked_in: colors.textMuted,
    on_leave: colors.primary,
  };

  return (
    <View style={[styles.badge, { backgroundColor: bgMap[status] || bgMap.absent }, size === 'sm' && styles.small]}>
      <Text style={size === 'sm' ? styles.iconSm : styles.icon}>{config.icon}</Text>
      {size !== 'sm' && <Text style={[styles.label, { color: textMap[status] || textMap.absent }]}>{config.label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  small: { paddingHorizontal: 6, paddingVertical: 3 },
  icon: { fontSize: 14, marginRight: 6 },
  iconSm: { fontSize: 12 },
  label: { fontSize: 12, fontWeight: '600' },
});
