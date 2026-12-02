import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { usersAPI, departmentsAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function EmployeeManagementScreen({ navigation }) {
  const { colors } = useTheme();
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [form, setForm] = useState({ email: '', password: '', full_name: '', role: 'employee', designation: '', department_id: '', salary: '', employee_id: '', phone: '' });

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => {
    load();
    departmentsAPI.list().then(r => setDepartments(r.data));
  }, []);

  const load = () => {
    usersAPI.list({ role: 'employee' }).then(r => setUsers(r.data));
  };

  const resetForm = () => setForm({ email: '', password: '', full_name: '', role: 'employee', designation: '', department_id: '', salary: '', employee_id: '', phone: '' });

  const handleSave = async () => {
    if (!form.full_name || (!editing && !form.email)) return showToast('Name and email are required', 'error');
    try {
      if (editing) {
        await usersAPI.update(editing.id, { full_name: form.full_name, designation: form.designation, department_id: form.department_id || null, salary: Number(form.salary) || 0, phone: form.phone });
        showToast('Employee updated!');
      } else {
        await usersAPI.create({ ...form, salary: Number(form.salary) || 0, department_id: form.department_id || null });
        showToast('Employee created!');
      }
      load();
      setShowModal(false);
      resetForm();
    } catch (e) {
      showToast(e.response?.data?.detail || 'Operation failed', 'error');
    }
  };

  const handleToggleActive = async (user) => {
    if (user.is_active) {
      await usersAPI.deactivate(user.id);
    } else {
      await usersAPI.activate(user.id);
    }
    load();
    showToast(`Employee ${user.is_active ? 'deactivated' : 'activated'}`);
  };

  const filtered = users.filter(u => u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) || (u.employee_id || '').includes(search));

  const renderItem = ({ item }) => (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
      <View style={styles.cardTop}>
        <View style={[styles.avatar, { backgroundColor: item.is_active ? colors.primary : colors.textMuted }]}>
          <Text style={styles.avatarText}>{item.full_name[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.empName, { color: colors.text }]}>{item.full_name}</Text>
          <Text style={[styles.empEmail, { color: colors.textSecondary }]}>{item.email}</Text>
          <Text style={[styles.empId, { color: colors.textMuted }]}>{item.designation} · {item.department?.name || 'No Dept'}</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => { setEditing(item); setForm({ full_name: item.full_name, designation: item.designation || '', department_id: String(item.department_id || ''), salary: String(item.salary || ''), phone: item.phone || '', email: item.email, role: item.role, password: '', employee_id: item.employee_id || '' }); setShowModal(true); }}
            style={[styles.actionBtn, { backgroundColor: colors.primary + '20' }]}
          >
            <Text style={{ fontSize: 14 }}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleToggleActive(item)}
            style={[styles.actionBtn, { backgroundColor: (item.is_active ? colors.danger : colors.success) + '20' }]}
          >
            <Text style={{ fontSize: 14 }}>{item.is_active ? '🚫' : '✅'}</Text>
          </TouchableOpacity>
        </View>
      </View>
      {item.salary ? <Text style={[styles.salary, { color: colors.success }]}>💰 ₹{Number(item.salary).toLocaleString('en-IN')}/mo</Text> : null}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Employee Management" onBack={() => navigation.goBack()} rightAction={() => { resetForm(); setEditing(null); setShowModal(true); }} rightIcon="➕" />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <View style={[styles.searchWrap, { backgroundColor: colors.surface }]}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="🔍  Search employees..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No employees found</Text>}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{editing ? 'Edit Employee' : 'Add Employee'}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { key: 'full_name', label: 'Full Name *', placeholder: 'John Doe' },
                ...(editing ? [] : [
                  { key: 'email', label: 'Email *', placeholder: 'john@company.com', keyboardType: 'email-address' },
                  { key: 'password', label: 'Password *', placeholder: 'Min 8 characters', secure: true },
                  { key: 'employee_id', label: 'Employee ID', placeholder: 'EMP001' },
                ]),
                { key: 'designation', label: 'Designation', placeholder: 'Software Engineer' },
                { key: 'phone', label: 'Phone', placeholder: '+91 XXXXXXXXXX', keyboardType: 'phone-pad' },
                { key: 'salary', label: 'Monthly Salary (₹)', placeholder: '50000', keyboardType: 'numeric' },
              ].map(f => (
                <View key={f.key} style={styles.formField}>
                  <Text style={[styles.formLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                  <TextInput
                    value={form[f.key]}
                    onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                    placeholder={f.placeholder}
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry={f.secure}
                    keyboardType={f.keyboardType || 'default'}
                    style={[styles.formInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
                  />
                </View>
              ))}
            </ScrollView>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={[styles.cancelBtn2, { borderColor: colors.glassBorder }]} onPress={() => setShowModal(false)}>
                <Text style={[{ color: colors.textSecondary, fontWeight: '600' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>{editing ? 'Update' : 'Create'}</Text>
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
  searchWrap: { padding: Spacing.base, paddingTop: 8, paddingBottom: 8 },
  searchInput: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14, height: 44 },
  list: { padding: Spacing.base, gap: Spacing.sm },
  card: { borderRadius: Radius.md, borderWidth: 1, padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  empName: { fontSize: 15, fontWeight: '700' },
  empEmail: { fontSize: 12 },
  empId: { fontSize: 12, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  salary: { fontSize: 13, fontWeight: '600', marginTop: 8 },
  empty: { textAlign: 'center', marginTop: 40 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  formField: { marginBottom: Spacing.md },
  formLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  formInput: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14, height: 48 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn2: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});
