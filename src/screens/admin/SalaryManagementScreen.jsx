import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { salaryAPI, usersAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import GlassCard from '../../components/GlassCard';
import { Spacing, Radius } from '../../theme';

export default function SalaryManagementScreen({ navigation }) {
  const { colors } = useTheme();
  const [increments, setIncrements] = useState([]);
  const [summary, setSummary] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ user_id: '', new_salary: '', effective_date: new Date().toISOString().split('T')[0], reason: '' });
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [selectedEmp, setSelectedEmp] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => {
    Promise.all([
      salaryAPI.increments(),
      salaryAPI.summary(),
      usersAPI.list({ role: 'employee' }),
    ]).then(([iRes, sRes, uRes]) => {
      setIncrements(iRes.data);
      setSummary(sRes.data);
      setEmployees(uRes.data);
    });
  }, []);

  const handleAddIncrement = async () => {
    if (!form.user_id || !form.new_salary) return showToast('Select employee and new salary', 'error');
    try {
      const res = await salaryAPI.addIncrement({ ...form, user_id: Number(form.user_id), new_salary: Number(form.new_salary) });
      setIncrements(is => [res.data, ...is]);
      showToast('Salary increment added! 💰');
      setShowModal(false);
      setForm({ user_id: '', new_salary: '', effective_date: new Date().toISOString().split('T')[0], reason: '' });
      setSelectedEmp(null);
      // Refresh summary
      salaryAPI.summary().then(r => setSummary(r.data));
    } catch (e) {
      showToast(e.response?.data?.detail || 'Failed', 'error');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Salary Management" onBack={() => navigation.goBack()} rightAction={() => setShowModal(true)} rightIcon="➕" />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <ScrollView contentContainerStyle={styles.content}>
        {summary && (
          <GlassCard style={{ marginBottom: Spacing.base }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>📊 Payroll Summary</Text>
            <View style={styles.summaryGrid}>
              {[
                { label: 'Total Payroll', value: `₹${(summary.total_payroll / 100000).toFixed(1)}L`, color: colors.primary },
                { label: 'Avg Salary', value: `₹${(summary.average_salary / 1000).toFixed(0)}K`, color: colors.success },
                { label: 'Min', value: `₹${(summary.min_salary / 1000).toFixed(0)}K`, color: colors.warning },
                { label: 'Max', value: `₹${(summary.max_salary / 1000).toFixed(0)}K`, color: colors.accent },
              ].map(s => (
                <View key={s.label} style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: s.color }]}>{s.value}</Text>
                  <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{s.label}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        )}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>📈 Increment History</Text>
        {increments.map(item => (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
            <View style={styles.cardTop}>
              <View style={[styles.empAvatar, { backgroundColor: colors.success }]}>
                <Text style={styles.empAvatarText}>{item.user?.full_name?.[0] || '?'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.empName, { color: colors.text }]}>{item.user?.full_name}</Text>
                <Text style={[styles.effectiveDate, { color: colors.textSecondary }]}>Effective: {new Date(item.effective_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
              </View>
              <View style={[styles.pctBadge, { backgroundColor: colors.success + '25' }]}>
                <Text style={[styles.pctText, { color: colors.success }]}>+{item.increment_percentage}%</Text>
              </View>
            </View>
            <View style={styles.salaryRow}>
              <Text style={[styles.prevSalary, { color: colors.textMuted }]}>₹{Number(item.previous_salary).toLocaleString('en-IN')}</Text>
              <Text style={[styles.arrow, { color: colors.textMuted }]}> → </Text>
              <Text style={[styles.newSalary, { color: colors.success }]}>₹{Number(item.new_salary).toLocaleString('en-IN')}</Text>
              <Text style={[styles.increment, { color: colors.success }]}>(+₹{Number(item.increment_amount).toLocaleString('en-IN')})</Text>
            </View>
            {item.reason && <Text style={[styles.reason, { color: colors.textMuted }]}>{item.reason}</Text>}
          </View>
        ))}
        {increments.length === 0 && <Text style={[styles.empty, { color: colors.textSecondary }]}>No salary increments yet</Text>}
        <View style={{ height: 32 }} />
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Salary Increment</Text>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Select Employee</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {employees.map(e => (
                <TouchableOpacity
                  key={e.id}
                  onPress={() => { setSelectedEmp(e); setForm(f => ({ ...f, user_id: String(e.id) })); }}
                  style={[styles.empChip, { backgroundColor: selectedEmp?.id === e.id ? colors.primary : colors.card, borderColor: selectedEmp?.id === e.id ? colors.primary : colors.glassBorder }]}
                >
                  <Text style={[styles.empChipText, { color: selectedEmp?.id === e.id ? '#fff' : colors.text }]}>{e.full_name.split(' ')[0]}</Text>
                  <Text style={[{ fontSize: 11, color: selectedEmp?.id === e.id ? '#ffffff90' : colors.textMuted }]}>₹{(e.salary / 1000).toFixed(0)}K</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {[
              { key: 'new_salary', label: 'New Monthly Salary (₹)', placeholder: '60000', keyboardType: 'numeric' },
              { key: 'effective_date', label: 'Effective Date', placeholder: 'YYYY-MM-DD' },
              { key: 'reason', label: 'Reason', placeholder: 'Performance appraisal...' },
            ].map(f => (
              <View key={f.key} style={{ marginBottom: 12 }}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                <TextInput value={form[f.key]} onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))} placeholder={f.placeholder} placeholderTextColor={colors.textMuted}
                  keyboardType={f.keyboardType || 'default'} style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} />
              </View>
            ))}
            {selectedEmp && form.new_salary && (
              <View style={[styles.preview, { backgroundColor: colors.success + '15' }]}>
                <Text style={[{ color: colors.success, fontWeight: '600', fontSize: 13 }]}>
                  ₹{Number(selectedEmp.salary).toLocaleString('en-IN')} → ₹{Number(form.new_salary).toLocaleString('en-IN')} (+{((Number(form.new_salary) - selectedEmp.salary) / selectedEmp.salary * 100).toFixed(1)}%)
                </Text>
              </View>
            )}
            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowModal(false)} style={[styles.cancelBtn, { borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAddIncrement} style={[styles.saveBtn, { backgroundColor: colors.success }]}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Apply Increment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: Spacing.base },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: Spacing.md },
  summaryGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 18, fontWeight: '800' },
  summaryLabel: { fontSize: 11, marginTop: 2 },
  card: { borderRadius: Radius.md, borderWidth: 1, padding: 14, marginBottom: Spacing.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  empAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  empAvatarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  empName: { fontSize: 15, fontWeight: '700' },
  effectiveDate: { fontSize: 12 },
  pctBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  pctText: { fontWeight: '700', fontSize: 13 },
  salaryRow: { flexDirection: 'row', alignItems: 'center' },
  prevSalary: { fontSize: 14 },
  arrow: { fontSize: 14 },
  newSalary: { fontSize: 16, fontWeight: '700' },
  increment: { fontSize: 12, marginLeft: 6 },
  reason: { fontSize: 12, marginTop: 6, fontStyle: 'italic' },
  empty: { textAlign: 'center', marginTop: 20 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  empChip: { borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, alignItems: 'center' },
  empChipText: { fontWeight: '600', fontSize: 13 },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14, height: 48 },
  preview: { borderRadius: Radius.sm, padding: 10, marginBottom: 12 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});
