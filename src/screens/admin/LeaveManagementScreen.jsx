import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { leavesAPI, reportsAPI } from '../../api';
import Header from '../../components/Header';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

const TABS = ['All Pending', 'All Leaves'];
const STATUS_COLORS = { pending: '#F59E0B', tl_approved: '#06B6D4', approved: '#10B981', rejected: '#EF4444', tl_rejected: '#EF4444' };

export default function LeaveManagementScreen({ navigation }) {
  const { colors } = useTheme();
  const [tab, setTab] = useState(0);
  const [leaves, setLeaves] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');

  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [pendingRes, allRes] = await Promise.all([
      leavesAPI.pending(),
      leavesAPI.all(),
    ]);
    setLeaves(pendingRes.data);
    setAllLeaves(allRes.data);
  };

  const handleReview = async (status) => {
    if (!selected) return;
    setProcessing(true);
    try {
      await leavesAPI.review(selected.id, status, comment);
      showToast(`Leave ${status}!`);
      load();
      setSelected(null);
      setComment('');
    } catch (e) {
      showToast('Action failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await reportsAPI.exportLeaves(exportFormat);
      setShowExportModal(false);
      Alert.alert(
        'Export Completed 📄',
        `Generated ${res.data.report_type} in ${res.data.format.toUpperCase()} format with ${res.data.total_records} leave records.`
      );
    } catch (e) {
      showToast('Export failed', 'error');
    }
  };

  const data = tab === 0 ? leaves : allLeaves;

  const renderItem = ({ item }) => {
    const statusColor = STATUS_COLORS[item.status] || colors.textMuted;
    return (
      <TouchableOpacity
        onPress={() => { setSelected(item); setComment(''); }}
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder, borderLeftColor: statusColor, borderLeftWidth: 4 }]}
      >
        <View style={styles.cardTop}>
          <Text style={[styles.empName, { color: colors.text }]}>{item.user?.full_name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '25' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
        <Text style={[styles.leaveInfo, { color: colors.textSecondary }]}>
          {item.leave_type} · {new Date(item.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {new Date(item.end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} ({item.days}d)
        </Text>
        <Text style={[styles.reason, { color: colors.textMuted }]} numberOfLines={1}>{item.reason}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title="Leave Management"
        onBack={() => navigation.goBack()}
        rightAction={() => setShowExportModal(true)}
        rightIcon="📥"
      />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      <View style={[styles.tabs, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
        {TABS.map((t, i) => (
          <TouchableOpacity key={t} onPress={() => setTab(i)} style={[styles.tab, tab === i && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}>
            <Text style={[styles.tabText, { color: tab === i ? colors.primary : colors.textSecondary }]}>{t}</Text>
            {i === 0 && leaves.length > 0 && <View style={[styles.tabBadge, { backgroundColor: colors.danger }]}><Text style={styles.tabBadgeText}>{leaves.length}</Text></View>}
          </TouchableOpacity>
        ))}
      </View>

      <FlatList data={data} keyExtractor={item => String(item.id)} renderItem={renderItem} contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No leave requests</Text>} />

      <Modal visible={!!selected} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Review Leave</Text>
            {selected && <>
              <Text style={[styles.modalInfo, { color: colors.textSecondary }]}><Text style={{ color: colors.text, fontWeight: '700' }}>{selected.user?.full_name}</Text> — {selected.leave_type}</Text>
              <Text style={[styles.modalInfo, { color: colors.textSecondary }]}>{new Date(selected.start_date).toLocaleDateString('en-IN')} → {new Date(selected.end_date).toLocaleDateString('en-IN')} ({selected.days}d)</Text>
              <Text style={[styles.modalReason, { color: colors.textSecondary }]}>{selected.reason}</Text>
              {selected.tl_comment && <Text style={[styles.tlComment, { color: colors.accent }]}>TL: {selected.tl_comment}</Text>}
            </>}
            <TextInput value={comment} onChangeText={setComment} placeholder="Admin comment..." placeholderTextColor={colors.textMuted}
              style={[styles.commentInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} multiline />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={[styles.rejectBtn, { borderColor: colors.danger }]} onPress={() => handleReview('rejected')} disabled={processing}>
                <Text style={[{ color: colors.danger, fontWeight: '700' }]}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.approveBtn, { backgroundColor: colors.success }]} onPress={() => handleReview('approved')} disabled={processing}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>{processing ? '...' : 'Approve'}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => setSelected(null)} style={{ alignItems: 'center', marginTop: 12 }}>
              <Text style={[{ color: colors.textMuted, fontSize: 14 }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Export Report Modal */}
      <Modal visible={showExportModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Export Leave Report 📥</Text>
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
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6 },
  tabText: { fontSize: 14, fontWeight: '600' },
  tabBadge: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  tabBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  list: { padding: Spacing.base, gap: Spacing.sm },
  card: { borderRadius: Radius.md, borderWidth: 1, padding: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  empName: { fontSize: 15, fontWeight: '700' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 10, fontWeight: '700' },
  leaveInfo: { fontSize: 13, textTransform: 'capitalize', marginBottom: 4 },
  reason: { fontSize: 12 },
  empty: { textAlign: 'center', marginTop: 40 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 12 },
  modalInfo: { fontSize: 14, marginBottom: 4 },
  modalReason: { fontSize: 13, fontStyle: 'italic', marginBottom: 8 },
  tlComment: { fontSize: 12, marginBottom: 12 },
  commentInput: { borderRadius: Radius.md, borderWidth: 1, padding: 12, minHeight: 70, textAlignVertical: 'top', marginBottom: 16, fontSize: 14 },
  formatChip: { flex: 1, height: 44, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  modalBtns: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, borderWidth: 1.5, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { flex: 1, borderWidth: 1.5, borderRadius: Radius.md, height: 50, alignItems: 'center', justifyContent: 'center' },
  approveBtn: { flex: 1, borderRadius: Radius.md, height: 50, alignItems: 'center', justifyContent: 'center' },
});

