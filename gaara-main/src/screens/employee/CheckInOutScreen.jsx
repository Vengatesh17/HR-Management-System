import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { attendanceAPI } from '../../api';
import Header from '../../components/Header';
import GlassCard from '../../components/GlassCard';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function CheckInOutScreen({ navigation }) {
  const { colors } = useTheme();
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [now, setNow] = useState(new Date());
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  useEffect(() => {
    loadToday();
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const loadToday = async () => {
    try {
      const res = await attendanceAPI.today();
      setToday(res.data);
    } catch (e) {}
  };

  const showToast = (message, type = 'success') => setToast({ visible: true, message, type });

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      await attendanceAPI.checkIn(notes || undefined);
      showToast('Checked in successfully! 🎉', 'success');
      await loadToday();
      setNotes('');
    } catch (e) {
      showToast(e.response?.data?.detail || 'Check-in failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      await attendanceAPI.checkOut(notes || undefined);
      showToast('Checked out successfully! See you tomorrow 👋', 'success');
      await loadToday();
      setNotes('');
    } catch (e) {
      showToast(e.response?.data?.detail || 'Check-out failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Attendance" onBack={() => navigation.goBack()} />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Clock */}
        <GlassCard style={[styles.clockCard, { borderColor: colors.primary + '40' }]}>
          <Text style={[styles.clockTime, { color: colors.primary }]}>{timeStr}</Text>
          <Text style={[styles.clockDate, { color: colors.textSecondary }]}>{dateStr}</Text>
        </GlassCard>

        {/* Status */}
        {today && (
          <GlassCard style={{ marginBottom: Spacing.base }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Record</Text>
            <View style={styles.recordRow}>
              <View style={styles.recordItem}>
                <Text style={styles.recordIcon}>🟢</Text>
                <Text style={[styles.recordLabel, { color: colors.textSecondary }]}>Check In</Text>
                <Text style={[styles.recordValue, { color: colors.success }]}>
                  {today.check_in ? new Date(today.check_in).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--'}
                </Text>
              </View>
              <View style={styles.recordItem}>
                <Text style={styles.recordIcon}>🔴</Text>
                <Text style={[styles.recordLabel, { color: colors.textSecondary }]}>Check Out</Text>
                <Text style={[styles.recordValue, { color: colors.danger }]}>
                  {today.check_out ? new Date(today.check_out).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--'}
                </Text>
              </View>
              <View style={styles.recordItem}>
                <Text style={styles.recordIcon}>⏱️</Text>
                <Text style={[styles.recordLabel, { color: colors.textSecondary }]}>Hours</Text>
                <Text style={[styles.recordValue, { color: colors.primary }]}>{today.working_hours || 0}h</Text>
              </View>
            </View>
            {today.is_late && (
              <View style={[styles.lateWarn, { backgroundColor: colors.warning + '20' }]}>
                <Text style={[styles.lateWarnText, { color: colors.warning }]}>⚠️ Late arrival recorded</Text>
              </View>
            )}
          </GlassCard>
        )}

        {/* Notes */}
        <GlassCard style={{ marginBottom: Spacing.lg }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes (optional)</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Add a note..."
            placeholderTextColor={colors.textMuted}
            style={[styles.notesInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
            multiline
            numberOfLines={3}
          />
        </GlassCard>

        {/* Action Button */}
        {!today?.check_in ? (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.success }]}
            onPress={handleCheckIn}
            disabled={loading}
          >
            <Text style={styles.actionBtnText}>{loading ? 'Processing...' : '🟢  Check In'}</Text>
          </TouchableOpacity>
        ) : !today?.check_out ? (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.danger }]}
            onPress={handleCheckOut}
            disabled={loading}
          >
            <Text style={styles.actionBtnText}>{loading ? 'Processing...' : '🔴  Check Out'}</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.actionBtn, { backgroundColor: colors.success + '30' }]}>
            <Text style={[styles.actionBtnText, { color: colors.success }]}>✅  Attendance Complete</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: Spacing.base },
  clockCard: { alignItems: 'center', marginBottom: Spacing.base, paddingVertical: 32 },
  clockTime: { fontSize: 42, fontWeight: '800', letterSpacing: -1 },
  clockDate: { fontSize: 14, marginTop: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: Spacing.md },
  recordRow: { flexDirection: 'row', justifyContent: 'space-around' },
  recordItem: { alignItems: 'center' },
  recordIcon: { fontSize: 22, marginBottom: 4 },
  recordLabel: { fontSize: 11, marginBottom: 4 },
  recordValue: { fontSize: 16, fontWeight: '700' },
  lateWarn: { borderRadius: Radius.sm, padding: 10, marginTop: Spacing.md, alignItems: 'center' },
  lateWarnText: { fontWeight: '600', fontSize: 13 },
  notesInput: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14, minHeight: 80, textAlignVertical: 'top' },
  actionBtn: { borderRadius: Radius.lg, height: 56, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  actionBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
