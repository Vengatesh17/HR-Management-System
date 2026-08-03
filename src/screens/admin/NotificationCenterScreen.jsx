import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { notificationsAPI, usersAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

const NOTIF_TYPES = ['general', 'announcement', 'holiday', 'check_in_reminder'];

export default function NotificationCenterScreen({ navigation }) {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'announcement', user_id: null });
  const [broadcast, setBroadcast] = useState(true);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => {
    notificationsAPI.list().then(r => setNotifications(r.data));
  }, []);

  const handleSend = async () => {
    if (!form.title || !form.message) return showToast('Title and message required', 'error');
    try {
      await notificationsAPI.send({ ...form, user_id: broadcast ? null : form.user_id });
      showToast(broadcast ? 'Notification broadcasted to all!' : 'Notification sent!');
      setShowModal(false);
    } catch (e) {
      showToast('Failed to send', 'error');
    }
  };

  const TYPE_ICONS = { general: '🔔', announcement: '📢', holiday: '🎉', check_in_reminder: '⏰' };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Notifications" onBack={() => navigation.goBack()} rightAction={() => setShowModal(true)} rightIcon="📤" />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <FlatList
        data={notifications}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
            <Text style={styles.icon}>{TYPE_ICONS[item.type] || '🔔'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.message, { color: colors.textSecondary }]} numberOfLines={2}>{item.message}</Text>
              <Text style={[styles.time, { color: colors.textMuted }]}>{new Date(item.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No notifications sent yet</Text>}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Send Notification</Text>
            <TouchableOpacity onPress={() => setBroadcast(b => !b)} style={styles.broadcastRow}>
              <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: broadcast ? colors.primary : 'transparent' }]}>
                {broadcast && <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>}
              </View>
              <Text style={[{ color: colors.text, marginLeft: 8 }]}>📢 Broadcast to all employees</Text>
            </TouchableOpacity>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Type</Text>
            <View style={styles.typeRow}>
              {NOTIF_TYPES.map(t => (
                <TouchableOpacity key={t} onPress={() => setForm(f => ({ ...f, type: t }))}
                  style={[styles.typeChip, { backgroundColor: form.type === t ? colors.primary : colors.card, borderColor: form.type === t ? colors.primary : colors.glassBorder }]}>
                  <Text style={[styles.typeChipText, { color: form.type === t ? '#fff' : colors.textSecondary }]}>{t.replace('_', ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {[
              { key: 'title', label: 'Title', placeholder: 'Notification title' },
              { key: 'message', label: 'Message', placeholder: 'Notification message...', multiline: true },
            ].map(f => (
              <View key={f.key} style={{ marginBottom: 12 }}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{f.label}</Text>
                <TextInput value={form[f.key]} onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))} placeholder={f.placeholder} placeholderTextColor={colors.textMuted}
                  multiline={f.multiline} numberOfLines={f.multiline ? 3 : 1}
                  style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text, minHeight: f.multiline ? 80 : 48, textAlignVertical: f.multiline ? 'top' : 'center' }]} />
              </View>
            ))}
            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowModal(false)} style={[styles.cancelBtn, { borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSend} style={[styles.sendBtn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Send</Text>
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
  card: { flexDirection: 'row', borderRadius: Radius.md, borderWidth: 1, padding: 14, gap: 12 },
  icon: { fontSize: 24 },
  title: { fontSize: 14, fontWeight: '700' },
  message: { fontSize: 13, marginTop: 3 },
  time: { fontSize: 11, marginTop: 6 },
  empty: { textAlign: 'center', marginTop: 40 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 12 },
  broadcastRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  typeChip: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  typeChipText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14 },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  sendBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});
