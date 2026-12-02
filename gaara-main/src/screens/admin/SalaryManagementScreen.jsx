import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Modal, ScrollView, Alert } from 'react-native';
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
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'pending'
  const [form, setForm] = useState({ user_id: '', new_salary: '', effective_date: new Date().toISOString().split('T')[0], reason: '', performance_rating: 'Meets Expectations' });
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [selectedEmp, setSelectedEmp] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  const fetchData = async () => {
    try {
      const [iRes, sRes, uRes] = await Promise.all([
        salaryAPI.increments(),
        salaryAPI.summary(),
        usersAPI.list({ role: 'employee' }),
      ]);
      setIncrements(iRes.data);
      setSummary(sRes.data);
      setEmployees(uRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddIncrement = async () => {
    if (!form.user_id || !form.new_salary) return showToast('Select employee and new salary', 'error');
    try {
      const res = await salaryAPI.addIncrement({ ...form, user_id: Number(form.user_id), new_salary: Number(form.new_salary) });
      setIncrements(is => [res.data, ...is]);
      showToast('Salary increment added! 💰');
      setShowModal(false);
      setForm({ user_id: '', new_salary: '', effective_date: new Date().toISOString().split('T')[0], reason: '', performance_rating: 'Meets Expectations' });
      setSelectedEmp(null);
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.detail || 'Failed', 'error');
    }
  };

  const handleReviewRecommendation = async (id, action) => {
    try {
      await salaryAPI.reviewIncrement(id, action);
      showToast(`Recommendation ${action}! ✨`);
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.detail || 'Action failed', 'error');
    }
  };

  const handleExport = async () => {
    try {
      const res = await salaryAPI.exportSalary(exportFormat);
      setShowExportModal(false);
      Alert.alert(
        'Export Generated! 📄',
        `Successfully generated ${res.data.report_type} in ${res.data.format.toUpperCase()} format with ${res.data.total_count} records.`
      );
    } catch (e) {
      showToast('Export failed', 'error');
    }
  };

  const pendingList = increments.filter(i => i.status === 'pending_approval');
  const displayList = activeTab === 'pending' ? pendingList : increments;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header 
        title="Salary Management" 
        onBack={() => navigation.goBack()} 
        rightAction={() => setShowExportModal(true)} 
        rightIcon="📥" 
      />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <ScrollView contentContainerStyle={styles.content}>
        {summary && (
          <GlassCard style={{ marginBottom: Spacing.base }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>📊 Payroll Summary</Text>
              <TouchableOpacity onPress={() => setShowModal(true)} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>+ New Increment</Text>
              </TouchableOpacity>
            </View>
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

        {/* Tab Filters */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            onPress={() => setActiveTab('all')}
            style={[styles.tab, activeTab === 'all' && { backgroundColor: colors.primary, borderColor: colors.primary }]}
          >
            <Text style={[styles.tabText, { color: activeTab === 'all' ? '#fff' : colors.text }]}>All History ({increments.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('pending')}
            style={[styles.tab, activeTab === 'pending' && { backgroundColor: colors.warning, borderColor: colors.warning }]}
          >
            <Text style={[styles.tabText, { color: activeTab === 'pending' ? '#fff' : colors.text }]}>
              Pending TL Recommendations ({pendingList.length})
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 12 }]}>
          {activeTab === 'pending' ? '⏳ Pending Approvals' : '📈 Increment History'}
        </Text>
        {displayList.map(item => (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
            <View style={styles.cardTop}>
              <View style={[styles.empAvatar, { backgroundColor: item.status === 'pending_approval' ? colors.warning : colors.success }]}>
                <Text style={styles.empAvatarText}>{item.user?.full_name?.[0] || '?'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.empName, { color: colors.text }]}>{item.user?.full_name}</Text>
                <Text style={[styles.effectiveDate, { color: colors.textSecondary }]}>
                  {item.recommender ? `Recommended by TL: ${item.recommender.full_name}` : `Effective: ${item.effective_date}`}
                </Text>
              </View>
              <View style={[styles.pctBadge, { backgroundColor: (item.status === 'pending_approval' ? colors.warning : colors.success) + '25' }]}>
                <Text style={[styles.pctText, { color: item.status === 'pending_approval' ? colors.warning : colors.success }]}>
                  +{item.increment_percentage}%
                </Text>
              </View>
            </View>
            <View style={styles.salaryRow}>
              <Text style={[styles.prevSalary, { color: colors.textMuted }]}>₹{Number(item.previous_salary).toLocaleString('en-IN')}</Text>
              <Text style={[styles.arrow, { color: colors.textMuted }]}> → </Text>
              <Text style={[styles.newSalary, { color: colors.success }]}>₹{Number(item.new_salary).toLocaleString('en-IN')}</Text>
              <Text style={[styles.increment, { color: colors.success }]}>(+₹{Number(item.increment_amount).toLocaleString('en-IN')})</Text>
            </View>
            {item.performance_rating && (
              <Text style={[{ fontSize: 12, color: colors.primary, marginTop: 4, fontWeight: '600' }]}>
                ⭐ Rating: {item.performance_rating}
              </Text>
            )}
            {item.reason && <Text style={[styles.reason, { color: colors.textMuted }]}>{item.reason}</Text>}

            {/* TL Recommendation Approval Controls */}
            {item.status === 'pending_approval' && (
              <View style={styles.actionRow}>
                <TouchableOpacity
                  onPress={() => handleReviewRecommendation(item.id, 'rejected')}
                  style={[styles.rejectBtn, { borderColor: colors.danger }]}
                >
                  <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 12 }}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleReviewRecommendation(item.id, 'approved')}
                  style={[styles.approveBtn, { backgroundColor: colors.success }]}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>Approve Increment</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
        {displayList.length === 0 && <Text style={[styles.empty, { color: colors.textSecondary }]}>No salary increments found</Text>}
        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Direct Add Increment Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Direct Increment</Text>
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
              { key: 'performance_rating', label: 'Performance Rating', placeholder: 'Exceeds Expectations / Meets Expectations' },
              { key: 'reason', label: 'Reason', placeholder: 'Performance appraisal...' },
            ].map(f => (
              <View key={f.key} style={{ marginBottom: 10 }}>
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

      {/* Export Report Modal */}
      <Modal visible={showExportModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Export Salary Report 📥</Text>
            <Text style={[{ color: colors.textSecondary, marginBottom: 16 }]}>Choose preferred format for downloading report:</Text>
            
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
              {['pdf', 'excel', 'csv'].map(fmt => (
                <TouchableOpacity
                  key={fmt}
                  onPress={() => setExportFormat(fmt)}
                  style={[
                    styles.formatChip,
                    {
                      backgroundColor: exportFormat === fmt ? colors.primary : colors.card,
                      borderColor: exportFormat === fmt ? colors.primary : colors.glassBorder
                    }
                  ]}
                >
                  <Text style={{ color: exportFormat === fmt ? '#fff' : colors.text, fontWeight: '700', textTransform: 'uppercase' }}>
                    {fmt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowExportModal(false)} style={[styles.cancelBtn, { borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleExport} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Download Report</Text>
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
  addBtn: { borderRadius: Radius.sm, paddingHorizontal: 10, paddingVertical: 6 },
  summaryGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 18, fontWeight: '800' },
  summaryLabel: { fontSize: 11, marginTop: 2 },
  tabContainer: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center', borderColor: '#ccc' },
  tabText: { fontSize: 12, fontWeight: '700' },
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
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#ffffff15' },
  approveBtn: { flex: 1, height: 36, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { flex: 1, height: 36, borderRadius: Radius.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', marginTop: 20 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  empChip: { borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, alignItems: 'center' },
  empChipText: { fontWeight: '600', fontSize: 13 },
  formatChip: { flex: 1, height: 44, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 10, fontSize: 13, height: 44 },
  preview: { borderRadius: Radius.sm, padding: 10, marginBottom: 12 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});

