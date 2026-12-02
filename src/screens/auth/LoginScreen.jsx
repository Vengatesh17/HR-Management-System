import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, StatusBar, Animated
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import { Spacing, Radius, Typography } from '../../theme';

export default function LoginScreen() {
  const { colors, toggleTheme, isDark } = useTheme();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' });
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const showToast = (message, type = 'error') => setToast({ visible: true, message, type });

  const handleLogin = async () => {
    if (!email.trim()) return showToast('Please enter your email');
    if (!password) return showToast('Please enter your password');

    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password, rememberMe);
      // Navigation handled by AppNavigator via auth state
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Please try again.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />

      {/* Background decoration */}
      <View style={[styles.circle1, { backgroundColor: colors.primary + '18' }]} />
      <View style={[styles.circle2, { backgroundColor: colors.secondary + '12' }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Theme toggle */}
          <TouchableOpacity onPress={toggleTheme} style={styles.themeBtn}>
            <Text style={{ fontSize: 20 }}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.logoWrap, { backgroundColor: colors.primary + '20', borderColor: colors.primary + '40' }]}>
              <Text style={styles.logoEmoji}>🏢</Text>
            </View>
            <Text style={[styles.brand, { color: colors.text }]}>HR MANAGER</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>Enterprise Attendance & HR Platform</Text>
          </View>

          {/* Card */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Welcome Back</Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>Sign in to your account</Text>

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Company Email</Text>
              <View style={[styles.inputWrap, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
                <Text style={styles.inputIcon}>📧</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@company.com"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.text }]}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Password</Text>
              <View style={[styles.inputWrap, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.text }]}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={styles.eyeBtn}>
                  <Text style={styles.inputIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Remember + Forgot */}
            <View style={styles.row}>
              <TouchableOpacity onPress={() => setRememberMe(v => !v)} style={styles.checkRow}>
                <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: rememberMe ? colors.primary : 'transparent' }]}>
                  {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={[styles.rememberText, { color: colors.textSecondary }]}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={[styles.forgotText, { color: colors.primary }]}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity
                style={[styles.loginBtn, { backgroundColor: loading ? colors.primary + '80' : colors.primary }]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Text style={styles.loginBtnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Demo Credentials */}
            <View style={[styles.demoBox, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '30' }]}>
              <Text style={[styles.demoTitle, { color: colors.primary }]}>🔑 Demo Credentials</Text>
              <Text style={[styles.demoText, { color: colors.textSecondary }]}>Admin: admin@company.com / Admin@123</Text>
              <Text style={[styles.demoText, { color: colors.textSecondary }]}>TL: tl@company.com / TL@123456</Text>
              <Text style={[styles.demoText, { color: colors.textSecondary }]}>Employee: employee@company.com / Employee@123</Text>
            </View>
          </View>

          <Text style={[styles.footer, { color: colors.textMuted }]}>© 2026 HR Manager · Enterprise Edition</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  circle1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, top: -80, right: -80 },
  circle2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, bottom: 50, left: -60 },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingVertical: 40 },
  themeBtn: { alignSelf: 'flex-end', padding: 8 },
  header: { alignItems: 'center', marginVertical: 24 },
  logoWrap: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 1 },
  logoEmoji: { fontSize: 36 },
  brand: { fontSize: 24, fontWeight: '900', letterSpacing: 4, marginBottom: 6 },
  tagline: { fontSize: 13, textAlign: 'center' },
  card: { borderRadius: Radius.xxl, borderWidth: 1, padding: 24, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 8 },
  cardTitle: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  cardSub: { fontSize: 14, marginBottom: 24 },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6, letterSpacing: 0.5 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: 14, height: 52 },
  inputIcon: { fontSize: 16, marginRight: 10 },
  input: { flex: 1, fontSize: 15, height: 52 },
  eyeBtn: { padding: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  checkRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  checkmark: { color: '#fff', fontSize: 11, fontWeight: '700' },
  rememberText: { fontSize: 13 },
  forgotText: { fontSize: 13, fontWeight: '600' },
  loginBtn: { borderRadius: Radius.lg, height: 54, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  demoBox: { borderRadius: Radius.md, borderWidth: 1, padding: 12 },
  demoTitle: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  demoText: { fontSize: 11, marginBottom: 2 },
  footer: { textAlign: 'center', fontSize: 12, marginTop: 8 },
});
