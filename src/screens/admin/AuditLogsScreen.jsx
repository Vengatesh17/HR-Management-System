import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { auditAPI } from '../../api';
import Header from '../../components/Header';
import { Spacing, Radius } from '../../theme';

export default function AuditLogsScreen({ navigation }) {
  const { colors } = useTheme();
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    auditAPI.list().then(r => setLogs(r.data));
  }, []);

  const ACTION_ICONS = { login: '🔐', create_user: '➕', update_user: '✏️', deactivate_user: '🚫', activate_user: '✅', reset_password: '🔑', salary_increment: '💰', create_department: '🏢', update_settings: '⚙️' };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Audit Logs" onBack={() => navigation.goBack()} />
      <FlatList
        data={logs}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.glassBorder }]}>
            <Text style={styles.actionIcon}>{ACTION_ICONS[item.action] || '📋'}</Text>
            <View style={{ flex: 1 }}>
              <View style={styles.rowTop}>
                <Text style={[styles.action, { color: colors.text }]}>{item.action.replace(/_/g, ' ')}</Text>
                <Text style={[styles.time, { color: colors.textMuted }]}>{new Date(item.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
              {item.details && <Text style={[styles.details, { color: colors.textSecondary }]}>{item.details}</Text>}
              {item.user && <Text style={[styles.user, { color: colors.primary }]}>by {item.user.full_name}</Text>}
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No audit logs found</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: Spacing.base },
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, borderBottomWidth: 1, gap: 12 },
  actionIcon: { fontSize: 20, marginTop: 2 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  action: { fontSize: 14, fontWeight: '600', textTransform: 'capitalize', flex: 1 },
  time: { fontSize: 11 },
  details: { fontSize: 12 },
  user: { fontSize: 11, marginTop: 3 },
  empty: { textAlign: 'center', marginTop: 40 },
});
