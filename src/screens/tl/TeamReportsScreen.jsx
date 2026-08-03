import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { reportsAPI } from '../../api';
import Header from '../../components/Header';
import { Spacing, Radius } from '../../theme';

export default function TeamReportsScreen({ navigation }) {
  const { colors } = useTheme();
  const now = new Date();
  const [report, setReport] = useState([]);

  useEffect(() => {
    reportsAPI.monthlyAttendance(now.getFullYear(), now.getMonth() + 1).then(r => setReport(r.data));
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title="Team Reports"
        subtitle={now.toLocaleString('default', { month: 'long', year: 'numeric' })}
        onBack={() => navigation.goBack()}
      />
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: Spacing.base },
  header: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md, borderWidth: 1, padding: 12, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingVertical: 12 },
  col: { flex: 2 },
  colNum: { flex: 1, textAlign: 'center', fontWeight: '700', fontSize: 14 },
  empName: { fontSize: 14, fontWeight: '600' },
  empId: { fontSize: 11, marginTop: 2 },
  empty: { textAlign: 'center', marginTop: 40 },
});
