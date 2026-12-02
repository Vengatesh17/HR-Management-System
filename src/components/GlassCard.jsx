import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Radius } from '../theme';

export default function GlassCard({ children, style, padding = 16 }) {
  const { colors } = useTheme();
  return (
    <View style={[
      styles.card,
      {
        backgroundColor: colors.card,
        borderColor: colors.glassBorder,
        padding,
      },
      style
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  }
});
