import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { departmentsAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function DepartmentManagementScreen({ navigation }) {
  const { colors } = useTheme();
  const [depts, setDepts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => { departmentsAPI.list().then(r => setDepts(r.data)); }, []);

  const handleSave = async () => {
    if (!form.name.trim()) return showToast('Department name is required', 'error');
    try {
      if (editing) {
        const res = await departmentsAPI.update(editing.id, form);
        setDepts(ds => ds.map(d => d.id === editing.id ? res.data : d));
        showToast('Department updated!');
      } else {
        const res = await departmentsAPI.create(form);
        setDepts(ds => [...ds, res.data]);
        showToast('Department created!');
      }
      setShowModal(false);
      setForm({ name: '', description: '' });
    } catch (e) {
      showToast(e.response?.data?.detail || 'Failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    await departmentsAPI.delete(id);
    setDepts(ds => ds.filter(d => d.id !== id));
    showToast('Department deleted');
  };

  const icons = ['🏗️', '🔧', '🎨', '💼', '📊', '🚀', '🔬', '🖥️', '🌐', '📱'];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Departments" onBack={() => navigation.goBack()} rightAction={() => { setEditing(null); setForm({ name: '', description: '' }); setShowModal(true); }} rightIcon="➕" />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />
      <FlatList
        data={depts}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
            <View style={[styles.iconWrap, { backgroundColor: colors.primary + '20' }]}>
              <Text style={{ fontSize: 24 }}>{icons[index % icons.length]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.deptName, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.deptDesc, { color: colors.textSecondary }]}>{item.description || 'No description'}</Text>
              <Text style={[styles.empCount, { color: colors.primary }]}>{item.employee_count || 0} employees</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => { setEditing(item); setForm({ name: item.name, description: item.description || '' }); setShowModal(true); }} style={[styles.btn, { backgroundColor: colors.primary + '20' }]}>
                <Text>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={[styles.btn, { backgroundColor: colors.danger + '20' }]}>
                <Text>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No departments yet</Text>}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{editing ? 'Edit Department' : 'New Department'}</Text>
            <TextInput value={form.name} onChangeText={v => setForm(f => ({ ...f, name: v }))} placeholder="Department Name" placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} />
            <TextInput value={form.description} onChangeText={v => setForm(f => ({ ...f, description: v }))} placeholder="Description (optional)" placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text, marginTop: 12 }]} multiline numberOfLines={3} />
            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowModal(false)} style={[styles.cancelBtn, { borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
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
  list: { padding: Spacing.base, gap: Spacing.sm },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md, borderWidth: 1, padding: 14, gap: 12 },
  iconWrap: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  deptName: { fontSize: 16, fontWeight: '700' },
  deptDesc: { fontSize: 12, marginTop: 2 },
  empCount: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', marginTop: 40 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});
