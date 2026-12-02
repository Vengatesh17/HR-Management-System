import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { leavesAPI } from '../../api';
import Header from '../../components/Header';
import GlassCard from '../../components/GlassCard';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

const LEAVE_TYPES = [
  { value: 'sick', label: 'Sick Leave', icon: '🤒' },
  { value: 'casual', label: 'Casual Leave', icon: '😎' },
  { value: 'annual', label: 'Annual Leave', icon: '🏖️' },
  { value: 'emergency', label: 'Emergency', icon: '🚨' },
];

export default function LeaveRequestScreen({ navigation }) {
  const { colors } = useTheme();
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => setToast({ visible: true, message, type });

  const handleSubmit = async () => {
    if (!leaveType) return showToast('Please select leave type', 'error');
    if (!startDate || !endDate) return showToast('Please enter start and end dates', 'error');
    if (!reason.trim()) return showToast('Please enter a reason', 'error');

    setLoading(true);
    try {
      await leavesAPI.apply({ leave_type: leaveType, start_date: startDate, end_date: endDate, reason });
      showToast('Leave application submitted! ✅', 'success');
      setTimeout(() => navigation.goBack(), 1500);
    } catch (e) {
      showToast(e.response?.data?.detail || 'Failed to apply leave', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Apply Leave" onBack={() => navigation.goBack()} />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <GlassCard style={{ marginBottom: Spacing.base }}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Leave Type</Text>
          <View style={styles.typeGrid}>
            {LEAVE_TYPES.map(t => (
              <TouchableOpacity
                key={t.value}
                onPress={() => setLeaveType(t.value)}
                style={[
                  styles.typeBtn,
                  { backgroundColor: colors.card, borderColor: leaveType === t.value ? colors.primary : colors.glassBorder },
                  leaveType === t.value && { backgroundColor: colors.primary + '20' }
                ]}
              >
                <Text style={{ fontSize: 22 }}>{t.icon}</Text>
                <Text style={[styles.typeBtnText, { color: leaveType === t.value ? colors.primary : colors.textSecondary }]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        <GlassCard style={{ marginBottom: Spacing.base }}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Start Date</Text>
          <TextInput
            value={startDate}
            onChangeText={setStartDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
          />
          <Text style={[styles.label, { color: colors.textSecondary, marginTop: Spacing.md }]}>End Date</Text>
          <TextInput
            value={endDate}
            onChangeText={setEndDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
          />
        </GlassCard>

        <GlassCard style={{ marginBottom: Spacing.xl }}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Reason</Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Briefly explain the reason for your leave..."
            placeholderTextColor={colors.textMuted}
            style={[styles.textarea, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
            multiline
            numberOfLines={4}
          />
        </GlassCard>

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: loading ? colors.primary + '70' : colors.primary }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitBtnText}>{loading ? 'Submitting...' : 'Submit Leave Request'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: Spacing.base },
  label: { fontSize: 12, fontWeight: '600', marginBottom: Spacing.sm, letterSpacing: 0.5, textTransform: 'uppercase' },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  typeBtn: { width: '47%', borderRadius: Radius.md, borderWidth: 1.5, padding: Spacing.md, alignItems: 'center', gap: 6 },
  typeBtnText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 14, fontSize: 15, height: 50 },
  textarea: { borderRadius: Radius.md, borderWidth: 1, padding: 14, fontSize: 14, minHeight: 100, textAlignVertical: 'top' },
  submitBtn: { borderRadius: Radius.lg, height: 54, alignItems: 'center', justifyContent: 'center' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
