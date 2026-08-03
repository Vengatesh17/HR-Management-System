import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { usersAPI, authAPI, salaryAPI } from '../../api';
import Header from '../../components/Header';
import GlassCard from '../../components/GlassCard';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function ProfileScreen({ navigation }) {
  const { colors } = useTheme();
  const { user, logout, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: user?.full_name || '', phone: user?.phone || '', address: user?.address || '' });
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [loading, setLoading] = useState(false);
  
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [payslipData, setPayslipData] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  const fetchPayslip = async () => {
    try {
      setLoading(true);
      const res = await salaryAPI.payslip();
      setPayslipData(res.data);
      setShowPayslipModal(true);
    } catch (e) {
      showToast('Failed to generate payslip', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPayslip = () => {
    Alert.alert(
      'Payslip Downloaded 📄',
      `Payslip for ${payslipData?.month} ${payslipData?.year} has been generated as PDF.`
    );
    setShowPayslipModal(false);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.update(user.id, { full_name: form.full_name, phone: form.phone, address: form.address });
      updateUser(res.data);
      setEditing(false);
      showToast('Profile updated successfully!');
    } catch (e) {
      showToast('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!pwForm.current || !pwForm.newPw) return showToast('Fill all password fields', 'error');
    if (pwForm.newPw !== pwForm.confirm) return showToast('Passwords do not match', 'error');
    if (pwForm.newPw.length < 6) return showToast('Password must be at least 6 characters', 'error');
    setLoading(true);
    try {
      await authAPI.changePassword(pwForm.current, pwForm.newPw);
      setPwForm({ current: '', newPw: '', confirm: '' });
      showToast('Password changed successfully!');
    } catch (e) {
      showToast(e.response?.data?.detail || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const info = [
    { icon: '📧', label: 'Email', value: user?.email },
    { icon: '🪪', label: 'Employee ID', value: user?.employee_id || 'N/A' },
    { icon: '💼', label: 'Designation', value: user?.designation || 'N/A' },
    { icon: '🏢', label: 'Department', value: user?.department?.name || 'N/A' },
    { icon: '📅', label: 'Joining Date', value: user?.joining_date ? new Date(user.joining_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A' },
    { icon: '💰', label: 'Salary', value: user?.salary ? `₹${Number(user.salary).toLocaleString('en-IN')}` : 'N/A' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="My Profile" onBack={() => navigation.goBack()} rightAction={() => setEditing(v => !v)} rightLabel={editing ? 'Cancel' : 'Edit'} />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />
      <ScrollView contentContainerStyle={styles.content}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{user?.full_name?.[0] || 'U'}</Text>
          </View>
          {editing ? (
            <TextInput
              value={form.full_name}
              onChangeText={t => setForm(f => ({ ...f, full_name: t }))}
              style={[styles.nameInput, { color: colors.text, borderBottomColor: colors.primary }]}
            />
          ) : (
            <Text style={[styles.name, { color: colors.text }]}>{user?.full_name}</Text>
          )}
          <View style={[styles.roleBadge, { backgroundColor: colors.primary + '25' }]}>
            <Text style={[styles.roleText, { color: colors.primary }]}>{user?.role?.toUpperCase()}</Text>
          </View>
        </View>

        {/* Info */}
        <GlassCard style={{ marginBottom: Spacing.base }}>
          {info.map(item => (
            <View key={item.label} style={[styles.infoRow, { borderBottomColor: colors.divider }]}>
              <Text style={styles.infoIcon}>{item.icon}</Text>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{item.label}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{item.value}</Text>
            </View>
          ))}
          {editing && (
            <>
              <View style={styles.editField}>
                <Text style={[styles.editLabel, { color: colors.textSecondary }]}>Phone</Text>
                <TextInput
                  value={form.phone}
                  onChangeText={t => setForm(f => ({ ...f, phone: t }))}
                  placeholder="+91 XXXXXXXXXX"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.editInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                  keyboardType="phone-pad"
                />
              </View>
              <View style={styles.editField}>
                <Text style={[styles.editLabel, { color: colors.textSecondary }]}>Address</Text>
                <TextInput
                  value={form.address}
                  onChangeText={t => setForm(f => ({ ...f, address: t }))}
                  placeholder="Your address"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.editInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                  multiline
                />
              </View>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave} disabled={loading}>
                <Text style={styles.saveBtnText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
              </TouchableOpacity>
            </>
          )}
        </GlassCard>

        {/* Payslips Action */}
        <GlassCard style={{ marginBottom: Spacing.base }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>📑 Salary & Payslips</Text>
          <Text style={[{ color: colors.textSecondary, fontSize: 13, marginBottom: 12 }]}>
            View itemized salary structure (Basic, HRA, Allowances, PF & Tax deductions) and download official monthly payslip.
          </Text>
          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={fetchPayslip} disabled={loading}>
            <Text style={styles.saveBtnText}>📄 View & Download Payslip</Text>
          </TouchableOpacity>
        </GlassCard>

        {/* Change Password */}
        <GlassCard style={{ marginBottom: Spacing.base }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🔐 Change Password</Text>
          {[
            { label: 'Current Password', key: 'current' },
            { label: 'New Password', key: 'newPw' },
            { label: 'Confirm Password', key: 'confirm' },
          ].map(f => (
            <TextInput
              key={f.key}
              value={pwForm[f.key]}
              onChangeText={v => setPwForm(p => ({ ...p, [f.key]: v }))}
              placeholder={f.label}
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              style={[styles.editInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text, marginBottom: Spacing.sm }]}
            />
          ))}
          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.secondary }]} onPress={handleChangePassword} disabled={loading}>
            <Text style={styles.saveBtnText}>Change Password</Text>
          </TouchableOpacity>
        </GlassCard>

        {/* Logout */}
        <TouchableOpacity style={[styles.logoutBtn, { borderColor: colors.danger }]} onPress={logout}>
          <Text style={[styles.logoutText, { color: colors.danger }]}>🚪  Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Payslip Modal */}
      <Modal visible={showPayslipModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Monthly Payslip 💵 ({payslipData?.month} {payslipData?.year})
            </Text>

            {payslipData && (
              <ScrollView style={{ maxHeight: 400, marginBottom: 16 }}>
                <View style={[styles.psCard, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
                  <Text style={[styles.psSectionHeader, { color: colors.primary }]}>EMPLOYEE DETAILS</Text>
                  <Text style={[{ color: colors.text, fontWeight: '700' }]}>{payslipData.employee_name} ({payslipData.employee_id})</Text>
                  <Text style={[{ color: colors.textSecondary, fontSize: 12 }]}>{payslipData.designation} • {payslipData.department}</Text>

                  <View style={styles.psDivider} />

                  <Text style={[styles.psSectionHeader, { color: colors.success }]}>EARNINGS</Text>
                  <View style={styles.psRow}><Text style={{ color: colors.textSecondary }}>Basic Salary (50%)</Text><Text style={{ color: colors.text, fontWeight: '600' }}>₹{payslipData.basic_salary.toLocaleString('en-IN')}</Text></View>
                  <View style={styles.psRow}><Text style={{ color: colors.textSecondary }}>HRA (30%)</Text><Text style={{ color: colors.text, fontWeight: '600' }}>₹{payslipData.hra.toLocaleString('en-IN')}</Text></View>
                  <View style={styles.psRow}><Text style={{ color: colors.textSecondary }}>Special Allowance (20%)</Text><Text style={{ color: colors.text, fontWeight: '600' }}>₹{payslipData.special_allowance.toLocaleString('en-IN')}</Text></View>
                  <View style={[styles.psRow, { marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.divider }]}>
                    <Text style={{ color: colors.text, fontWeight: '700' }}>Gross Earnings</Text>
                    <Text style={{ color: colors.success, fontWeight: '800' }}>₹{payslipData.gross_salary.toLocaleString('en-IN')}</Text>
                  </View>

                  <View style={styles.psDivider} />

                  <Text style={[styles.psSectionHeader, { color: colors.danger }]}>DEDUCTIONS</Text>
                  <View style={styles.psRow}><Text style={{ color: colors.textSecondary }}>PF Contribution (12% of Basic)</Text><Text style={{ color: colors.danger }}>-₹{payslipData.pf_deduction.toLocaleString('en-IN')}</Text></View>
                  <View style={styles.psRow}><Text style={{ color: colors.textSecondary }}>Tax Deduction (TDS)</Text><Text style={{ color: colors.danger }}>-₹{payslipData.tax_deduction.toLocaleString('en-IN')}</Text></View>
                  <View style={[styles.psRow, { marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.divider }]}>
                    <Text style={{ color: colors.text, fontWeight: '700' }}>Total Deductions</Text>
                    <Text style={{ color: colors.danger, fontWeight: '800' }}>-₹{payslipData.total_deductions.toLocaleString('en-IN')}</Text>
                  </View>

                  <View style={[styles.netHighlight, { backgroundColor: colors.success + '20' }]}>
                    <Text style={{ color: colors.success, fontWeight: '800', fontSize: 16 }}>
                      NET PAYOUT: ₹{payslipData.net_salary.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              </ScrollView>
            )}

            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowPayslipModal(false)} style={[styles.cancelBtn, { borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDownloadPayslip} style={[styles.saveBtn, { backgroundColor: colors.primary, marginTop: 0 }]}>
                <Text style={styles.saveBtnText}>📥 Download PDF</Text>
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
  avatarSection: { alignItems: 'center', marginBottom: Spacing.xl },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  nameInput: { fontSize: 22, fontWeight: '800', borderBottomWidth: 2, paddingBottom: 4, marginBottom: 8, minWidth: 200, textAlign: 'center' },
  roleBadge: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 5 },
  roleText: { fontWeight: '700', fontSize: 12, letterSpacing: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  infoIcon: { fontSize: 18, width: 30 },
  infoLabel: { fontSize: 13, width: 110 },
  infoValue: { fontSize: 13, fontWeight: '600', flex: 1 },
  editField: { marginTop: Spacing.md },
  editLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  editInput: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14 },
  saveBtn: { borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.md, paddingHorizontal: 16 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: Spacing.md },
  logoutBtn: { borderRadius: Radius.lg, borderWidth: 1.5, height: 52, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontWeight: '700', fontSize: 15 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16 },
  psCard: { borderRadius: Radius.md, borderWidth: 1, padding: 14 },
  psSectionHeader: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  psDivider: { height: 1, backgroundColor: '#ffffff15', marginVertical: 12 },
  psRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  netHighlight: { borderRadius: Radius.sm, padding: 12, alignItems: 'center', marginTop: 12 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});

