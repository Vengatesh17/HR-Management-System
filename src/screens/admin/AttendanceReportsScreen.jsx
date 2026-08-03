import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { reportsAPI } from '../../api';
import Header from '../../components/Header';
import GlassCard from '../../components/GlassCard';
import { Spacing, Radius } from '../../theme';

export default function AttendanceReportsScreen({ navigation }) {
  const { colors } = useTheme();
  const now = new Date();
  const [report, setReport] = useState([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');

  useEffect(() => {
    reportsAPI.monthlyAttendance(now.getFullYear(), now.getMonth() + 1).then(r => setReport(r.data));
  }, []);

  const totalPresent = report.reduce((a, r) => a + r.present, 0);
  const avgPct = report.length ? Math.round(report.reduce((a, r) => a + r.percentage, 0) / report.length) : 0;

  const handleExport = async () => {
    try {
      const res = await reportsAPI.exportAttendance(now.getFullYear(), now.getMonth() + 1, exportFormat);
      setShowExportModal(false);
      Alert.alert(
        'Export Completed 📄',
        `Generated ${res.data.report_type} in ${res.data.format.toUpperCase()} format with ${res.data.total_records} employee records.`
      );
    } catch (e) {
      Alert.alert('Export Failed', 'Unable to export attendance report');
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title="Attendance Reports"
        subtitle={now.toLocaleString('default', { month: 'long', year: 'numeric' })}
        onBack={() => navigation.goBack()}
        rightAction={() => setShowExportModal(true)}
        rightIcon="📥"
      />
      <GlassCard style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.primary }]}>{report.length}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Employees</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.success }]}>{totalPresent}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total Presents</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: avgPct >= 80 ? colors.success : colors.danger }]}>{avgPct}%</Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Avg Attendance</Text>
          </View>
        </View>
      </GlassCard>
      <FlatList
        data={report}
        keyExtractor={item => String(item.user_id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={[styles.headerRow, { backgroundColor: colors.card }]}>
            <Text style={[styles.colName, { color: colors.textSecondary }]}>Employee</Text>
            <Text style={[styles.colNum, { color: colors.textSecondary }]}>Present</Text>
            <Text style={[styles.colNum, { color: colors.textSecondary }]}>Absent</Text>
            <Text style={[styles.colNum, { color: colors.textSecondary }]}>%</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.glassBorder }]}>
            <View style={styles.colName}>
              <Text style={[styles.empName, { color: colors.text }]}>{item.employee_name}</Text>
              <Text style={[styles.empDept, { color: colors.textMuted }]}>{item.department}</Text>
            </View>
            <Text style={[styles.colNum, { color: colors.success }]}>{item.present}</Text>
            <Text style={[styles.colNum, { color: colors.danger }]}>{item.absent}</Text>
            <Text style={[styles.colNum, { color: item.percentage >= 80 ? colors.success : colors.danger }]}>{item.percentage}%</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No data</Text>}
      />

      {/* Export Modal */}
      <Modal visible={showExportModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Export Attendance Report 📥</Text>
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
  summaryCard: { margin: Spacing.base, marginBottom: 0 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 22, fontWeight: '800' },
  summaryLabel: { fontSize: 11, marginTop: 2 },
  list: { padding: Spacing.base, paddingTop: Spacing.sm },
  headerRow: { flexDirection: 'row', padding: 12, borderRadius: Radius.sm, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, alignItems: 'center' },
  colName: { flex: 2 },
  colNum: { flex: 1, textAlign: 'center', fontWeight: '700', fontSize: 14 },
  empName: { fontSize: 14, fontWeight: '600' },
  empDept: { fontSize: 11, marginTop: 2 },
  empty: { textAlign: 'center', marginTop: 40 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  formatChip: { flex: 1, height: 44, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { flex: 1, borderRadius: Radius.md, height: 48, alignItems: 'center', justifyContent: 'center' },
});

