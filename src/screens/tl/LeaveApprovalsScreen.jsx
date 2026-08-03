import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { leavesAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function LeaveApprovalsScreen({ navigation }) {
  const { colors } = useTheme();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => {
    leavesAPI.pending().then(r => setLeaves(r.data)).finally(() => setLoading(false));
  }, []);

  const handleReview = async (status) => {
    if (!selected) return;
    setProcessing(true);
    try {
      await leavesAPI.review(selected.id, status, comment);
      setLeaves(ls => ls.filter(l => l.id !== selected.id));
      setSelected(null);
      setComment('');
      showToast(`Leave ${status} successfully!`);
    } catch (e) {
      showToast(e.response?.data?.detail || 'Action failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => { setSelected(item); setComment(''); }}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}
    >
      <View style={styles.cardTop}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{item.user?.full_name?.[0] || '?'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.empName, { color: colors.text }]}>{item.user?.full_name}</Text>
          <Text style={[styles.leaveType, { color: colors.primary }]}>{item.leave_type} leave · {item.days} day{item.days !== 1 ? 's' : ''}</Text>
        </View>
        <View style={[styles.pendingBadge, { backgroundColor: colors.warning + '25' }]}>
          <Text style={[styles.pendingText, { color: colors.warning }]}>Pending</Text>
        </View>
      </View>
      <Text style={[styles.dates, { color: colors.textSecondary }]}>
        📅 {new Date(item.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} → {new Date(item.end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
      </Text>
      <Text style={[styles.reason, { color: colors.textSecondary }]} numberOfLines={2}>{item.reason}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Leave Approvals" subtitle={`${leaves.length} pending`} onBack={() => navigation.goBack()} />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <FlatList
        data={leaves}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No pending leave requests 🎉</Text>}
      />

      {/* Review Modal */}
      <Modal visible={!!selected} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Review Leave Request</Text>
            {selected && (
              <>
                <Text style={[styles.modalInfo, { color: colors.textSecondary }]}>
                  <Text style={{ color: colors.text, fontWeight: '700' }}>{selected.user?.full_name}</Text> — {selected.leave_type} leave
                </Text>
                <Text style={[styles.modalInfo, { color: colors.textSecondary }]}>
                  {new Date(selected.start_date).toLocaleDateString('en-IN')} to {new Date(selected.end_date).toLocaleDateString('en-IN')} ({selected.days} days)
                </Text>
                <Text style={[styles.modalReason, { color: colors.textSecondary }]}>{selected.reason}</Text>
              </>
            )}
            <Text style={[styles.commentLabel, { color: colors.textSecondary }]}>Comment (optional)</Text>
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Add a comment..."
              placeholderTextColor={colors.textMuted}
              style={[styles.commentInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
              multiline
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={[styles.rejectBtn, { borderColor: colors.danger }]} onPress={() => handleReview('rejected')} disabled={processing}>
                <Text style={[styles.rejectBtnText, { color: colors.danger }]}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.approveBtn, { backgroundColor: colors.success }]} onPress={() => handleReview('approved')} disabled={processing}>
                <Text style={styles.approveBtnText}>{processing ? '...' : 'Approve'}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => setSelected(null)} style={styles.cancelBtn}>
              <Text style={[styles.cancelBtnText, { color: colors.textMuted }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: Spacing.base, gap: Spacing.sm },
  card: { borderRadius: Radius.md, borderWidth: 1, padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  empName: { fontSize: 15, fontWeight: '700' },
  leaveType: { fontSize: 12, fontWeight: '600', marginTop: 2, textTransform: 'capitalize' },
  pendingBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  pendingText: { fontSize: 11, fontWeight: '700' },
  dates: { fontSize: 13, marginBottom: 4 },
  reason: { fontSize: 13, color: '#94A3B8' },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 14 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  modalInfo: { fontSize: 14, marginBottom: 6 },
  modalReason: { fontSize: 13, marginBottom: 16, fontStyle: 'italic' },
  commentLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  commentInput: { borderRadius: Radius.md, borderWidth: 1, padding: 12, minHeight: 80, fontSize: 14, textAlignVertical: 'top', marginBottom: 16 },
  modalBtns: { flexDirection: 'row', gap: 12 },
  rejectBtn: { flex: 1, borderWidth: 1.5, borderRadius: Radius.md, height: 50, alignItems: 'center', justifyContent: 'center' },
  rejectBtnText: { fontWeight: '700', fontSize: 15 },
  approveBtn: { flex: 1, borderRadius: Radius.md, height: 50, alignItems: 'center', justifyContent: 'center' },
  approveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  cancelBtn: { alignItems: 'center', marginTop: 12 },
  cancelBtnText: { fontSize: 14 },
});
