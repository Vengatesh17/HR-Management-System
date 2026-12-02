import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { holidaysAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function HolidayManagementScreen({ navigation }) {
  const { colors } = useTheme();
  const [holidays, setHolidays] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', date: '', description: '', is_recurring: false });
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => {
    holidaysAPI.list(new Date().getFullYear()).then(r => setHolidays(r.data));
  }, []);

  const handleSave = async () => {
    if (!form.name || !form.date) return showToast('Name and date are required', 'error');
    try {
      if (editing) {
        const res = await holidaysAPI.update(editing.id, form);
        setHolidays(hs => hs.map(h => h.id === editing.id ? res.data : h));
      } else {
        const res = await holidaysAPI.create(form);
        setHolidays(hs => [...hs, res.data].sort((a, b) => new Date(a.date) - new Date(b.date)));
      }
      showToast(editing ? 'Holiday updated!' : 'Holiday added!');
      setShowModal(false);
    } catch (e) {
      showToast('Failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    await holidaysAPI.delete(id);
    setHolidays(hs => hs.filter(h => h.id !== id));
    showToast('Holiday deleted');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Holiday Calendar" onBack={() => navigation.goBack()} rightAction={() => { setEditing(null); setForm({ name: '', date: '', description: '', is_recurring: false }); setShowModal(true); }} rightIcon="➕" />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />
      <FlatList
        data={holidays}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isPast = new Date(item.date) < new Date();
          return (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder, opacity: isPast ? 0.6 : 1 }]}>
              <View style={styles.dateBox}>
                <Text style={[styles.dateDay, { color: colors.primary }]}>{new Date(item.date).getDate()}</Text>
                <Text style={[styles.dateMonth, { color: colors.textSecondary }]}>{new Date(item.date).toLocaleString('default', { month: 'short' })}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                {item.description && <Text style={[styles.desc, { color: colors.textSecondary }]}>{item.description}</Text>}
                {item.is_recurring && <Text style={[styles.recurring, { color: colors.success }]}>🔁 Annual</Text>}
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => { setEditing(item); setForm({ name: item.name, date: item.date, description: item.description || '', is_recurring: item.is_recurring }); setShowModal(true); }} style={[styles.btn, { backgroundColor: colors.primary + '20' }]}>
                  <Text>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={[styles.btn, { backgroundColor: colors.danger + '20' }]}>
                  <Text>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No holidays added</Text>}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{editing ? 'Edit Holiday' : 'Add Holiday'}</Text>
            {[
              { key: 'name', label: 'Holiday Name', placeholder: 'Diwali' },
              { key: 'date', label: 'Date (YYYY-MM-DD)', placeholder: '2026-10-20' },
              { key: 'description', label: 'Description', placeholder: 'Optional' },
            ].map(f => (
              <View key={f.key} style={{ marginBottom: 12 }}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                <TextInput value={form[f.key]} onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))} placeholder={f.placeholder} placeholderTextColor={colors.textMuted}
                  style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} />
              </View>
            ))}
            <TouchableOpacity onPress={() => setForm(f => ({ ...f, is_recurring: !f.is_recurring }))} style={styles.recurringToggle}>
              <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: form.is_recurring ? colors.primary : 'transparent' }]}>
                {form.is_recurring && <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>}
              </View>
              <Text style={[{ color: colors.text, marginLeft: 8 }]}>Annual/Recurring holiday</Text>
            </TouchableOpacity>
            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowModal(false)} style={[styles.cancelBtn, { borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>{editing ? 'Update' : 'Add'}</Text>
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
  dateBox: { alignItems: 'center', width: 44 },
  dateDay: { fontSize: 22, fontWeight: '800' },
  dateMonth: { fontSize: 11 },
  name: { fontSize: 15, fontWeight: '700' },
  desc: { fontSize: 12, marginTop: 2 },
  recurring: { fontSize: 11, marginTop: 3 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', marginTop: 40 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14, height: 48 },
  recurringToggle: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  modalBtns: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});
