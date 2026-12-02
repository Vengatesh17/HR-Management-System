import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { notificationsAPI } from '../../api';
import Header from '../../components/Header';
import { Spacing, Radius } from '../../theme';

const TYPE_ICONS = {
  check_in_reminder: '⏰',
  leave_approved: '✅',
  leave_rejected: '❌',
  announcement: '📢',
  holiday: '🎉',
  general: '🔔',
};

export default function NotificationsScreen({ navigation }) {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    notificationsAPI.list().then(r => setNotifications(r.data));
  }, []);

  const markRead = async (id) => {
    await notificationsAPI.markRead(id);
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title="Notifications"
        onBack={() => navigation.goBack()}
        rightAction={() => { notificationsAPI.markAllRead(); setNotifications(ns => ns.map(n => ({ ...n, is_read: true }))); }}
        rightLabel="All Read"
      />
      <FlatList
        data={notifications}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => markRead(item.id)}
            style={[styles.item, { backgroundColor: item.is_read ? colors.card : colors.primary + '12', borderColor: item.is_read ? colors.glassBorder : colors.primary + '40' }]}
          >
            <Text style={styles.typeIcon}>{TYPE_ICONS[item.type] || '🔔'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.message, { color: colors.textSecondary }]}>{item.message}</Text>
              <Text style={[styles.time, { color: colors.textMuted }]}>{new Date(item.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            {!item.is_read && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>No notifications</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: Spacing.base, gap: Spacing.sm },
  item: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: Radius.md, borderWidth: 1, padding: 14, gap: 12 },
  typeIcon: { fontSize: 22, marginTop: 2 },
  title: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  message: { fontSize: 13, lineHeight: 18 },
  time: { fontSize: 11, marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  empty: { textAlign: 'center', marginTop: 40 },
});
