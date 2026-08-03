import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ScrollView, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { reportsAPI, salaryAPI, usersAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function TeamReportsScreen({ navigation }) {
  const { colors } = useTheme();
  const now = new Date();
  const [report, setReport] = useState([]);
  const [teamUsers, setTeamUsers] = useState([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showRecModal, setShowRecModal] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [recForm, setRecForm] = useState({
    recommended_salary: '',
    effective_date: new Date().toISOString().split('T')[0],
    reason: '',
    performance_rating: 'Exceeds Expectations'
  });

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  const fetchData = async () => {
    try {
      const [rRes, uRes] = await Promise.all([
        reportsAPI.monthlyAttendance(now.getFullYear(), now.getMonth() + 1),
        usersAPI.list({ role: 'employee' })
      ]);
      setReport(rRes.data);
      setTeamUsers(uRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExport = async () => {
    try {
      const res = await reportsAPI.exportAttendance(now.getFullYear(), now.getMonth() + 1, exportFormat);
      setShowExportModal(false);
      Alert.alert(
        'Export Completed 📄',
        `Generated ${res.data.report_type} in ${res.data.format.toUpperCase()} format with ${res.data.total_records} team member records.`
      );
    } catch (e) {
      showToast('Export failed', 'error');
    }
  };

  const handleSubmitRecommendation = async () => {
    if (!selectedUser || !recForm.recommended_salary || !recForm.reason) {
      return showToast('Select employee, salary, and justification', 'error');
    }
    try {
      await salaryAPI.recommendIncrement({
        user_id: selectedUser.id,
        recommended_salary: Number(recForm.recommended_salary),
        effective_date: recForm.effective_date,
        reason: recForm.reason,
        performance_rating: recForm.performance_rating
      });
      showToast('Increment recommendation sent to Admin! 🚀');
      setShowRecModal(false);
      setSelectedUser(null);
      setRecForm({ recommended_salary: '', effective_date: new Date().toISOString().split('T')[0], reason: '', performance_rating: 'Exceeds Expectations' });
    } catch (e) {
      showToast(e.response?.data?.detail || 'Failed to submit recommendation', 'error');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title="Team Reports"
        subtitle={now.toLocaleString('default', { month: 'long', year: 'numeric' })}
        onBack={() => navigation.goBack()}
        rightAction={() => setShowExportModal(true)}
        rightIcon="📥"
      />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <View style={styles.topBanner}>
        <TouchableOpacity
          onPress={() => setShowRecModal(true)}
          style={[styles.recBannerBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>💡 Recommend Salary Increment for Team</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={report}
        keyExtractor={item => String(item.user_id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={[styles.header, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
            <Text style={[styles.col, { color: colors.textSecondary }]}>Employee</Text>
            <Text style={[styles.colNum, { color: colors.textSecondary }]}>Present</Text>
            <Text style={[styles.colNum, { color: colors.textSecondary }]}>Absent</Text>
            <Text style={[styles.colNum, { color: colors.textSecondary }]}>%</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.glassBorder }]}>
            <View style={styles.col}>
              <Text style={[styles.empName, { color: colors.text }]}>{item.employee_name}</Text>
              <Text style={[styles.empId, { color: colors.textMuted }]}>{item.employee_id}</Text>
            </View>
            <Text style={[styles.colNum, { color: colors.success }]}>{item.present}</Text>
            <Text style={[styles.colNum, { color: colors.danger }]}>{item.absent}</Text>
            <Text style={[styles.colNum, { color: item.percentage >= 80 ? colors.success : colors.danger }]}>{item.percentage}%</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No data available</Text>}
      />

      {/* Recommend Increment Modal */}
      <Modal visible={showRecModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Recommend Salary Increment</Text>
            
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Select Team Member</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {teamUsers.map(u => (
                <TouchableOpacity
                  key={u.id}
                  onPress={() => { setSelectedUser(u); }}
                  style={[
                    styles.empChip,
                    {
                      backgroundColor: selectedUser?.id === u.id ? colors.primary : colors.card,
                      borderColor: selectedUser?.id === u.id ? colors.primary : colors.glassBorder
                    }
                  ]}
                >
                  <Text style={{ color: selectedUser?.id === u.id ? '#fff' : colors.text, fontWeight: '600' }}>{u.full_name.split(' ')[0]}</Text>
                  <Text style={{ fontSize: 10, color: selectedUser?.id === u.id ? '#ffffff90' : colors.textMuted }}>₹{(u.salary / 1000).toFixed(0)}K</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {[
              { key: 'recommended_salary', label: 'Recommended Monthly Salary (₹)', placeholder: '65000', keyboardType: 'numeric' },
              { key: 'effective_date', label: 'Effective Date', placeholder: 'YYYY-MM-DD' },
              { key: 'performance_rating', label: 'Performance Rating', placeholder: 'Exceeds Expectations / Exceptional' },
              { key: 'reason', label: 'Justification Notes for Admin', placeholder: 'Led Q3 release, delivered critical client features...' },
            ].map(f => (
              <View key={f.key} style={{ marginBottom: 10 }}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                <TextInput
                  value={recForm[f.key]}
                  onChangeText={v => setRecForm(p => ({ ...p, [f.key]: v }))}
                  placeholder={f.placeholder}
                  placeholderTextColor={colors.textMuted}
                  keyboardType={f.keyboardType || 'default'}
                  style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                />
              </View>
            ))}

            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowRecModal(false)} style={[styles.cancelBtn, { borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSubmitRecommendation} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Send to Admin</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Export Report Modal */}
      <Modal visible={showExportModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Export Team Report 📥</Text>
            <Text style={[{ color: colors.textSecondary, marginBottom: 16 }]}>Choose export format:</Text>
            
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
  topBanner: { paddingHorizontal: Spacing.base, paddingTop: Spacing.sm },
  recBannerBtn: { paddingVertical: 12, borderRadius: Radius.md, alignItems: 'center' },
  list: { padding: Spacing.base },
  header: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md, borderWidth: 1, padding: 12, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingVertical: 12 },
  col: { flex: 2 },
  colNum: { flex: 1, textAlign: 'center', fontWeight: '700', fontSize: 14 },
  empName: { fontSize: 14, fontWeight: '600' },
  empId: { fontSize: 11, marginTop: 2 },
  empty: { textAlign: 'center', marginTop: 40 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  empChip: { borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, alignItems: 'center' },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 10, fontSize: 13, height: 44 },
  formatChip: { flex: 1, height: 44, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});

