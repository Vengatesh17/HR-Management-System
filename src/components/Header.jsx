import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Typography, Spacing } from '../theme';

export default function Header({ title, subtitle, onBack, rightAction, rightIcon, rightLabel }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
      <StatusBar barStyle={colors.statusBar === 'light' ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
            <Text style={[styles.backIcon, { color: colors.primary }]}>←</Text>
          </TouchableOpacity>
        ) : <View style={styles.backBtn} />}

        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
        </View>

        {rightAction ? (
          <TouchableOpacity onPress={rightAction} style={styles.rightBtn} activeOpacity={0.7}>
            {rightIcon ? (
              <Text style={{ fontSize: 20 }}>{rightIcon}</Text>
            ) : (
              <Text style={[styles.rightLabel, { color: colors.primary }]}>{rightLabel}</Text>
            )}
          </TouchableOpacity>
        ) : <View style={styles.rightBtn} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: 22, fontWeight: '600' },
  titleWrap: { flex: 1, alignItems: 'center' },
  title: { ...Typography.h4, textAlign: 'center' },
  subtitle: { fontSize: 11, marginTop: 1, textAlign: 'center' },
  rightBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  rightLabel: { ...Typography.label },
});
