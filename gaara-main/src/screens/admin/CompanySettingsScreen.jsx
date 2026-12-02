import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { settingsAPI } from '../../api';
import Header from '../../components/Header';
import GlassCard from '../../components/GlassCard';
import Toast from '../../components/Toast';
import { Spacing, Radius } from '../../theme';

export default function CompanySettingsScreen({ navigation }) {
  const { colors } = useTheme();
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({});
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const showToast = (msg, type = 'success') => setToast({ visible: true, message: msg, type });

  useEffect(() => {
    settingsAPI.get().then(r => { setSettings(r.data); setForm(r.data); });
  }, []);

  const handleSave = async () => {
    try {
      const res = await settingsAPI.update(form);
      setSettings(res.data);
      showToast('Settings saved! ⚙️');
    } catch (e) {
      showToast('Failed to save settings', 'error');
    }
  };

  const fields = [
    { key: 'company_name', label: 'Company Name', placeholder: 'TechCorp IT Solutions' },
    { key: 'work_start_time', label: 'Work Start Time', placeholder: '09:00' },
    { key: 'work_end_time', label: 'Work End Time', placeholder: '18:00' },
    { key: 'late_threshold_minutes', label: 'Late Threshold (mins)', placeholder: '15', keyboardType: 'numeric' },
    { key: 'half_day_hours', label: 'Half Day Hours', placeholder: '4', keyboardType: 'numeric' },
    { key: 'working_days', label: 'Working Days (comma-separated)', placeholder: 'Mon,Tue,Wed,Thu,Fri' },
    { key: 'timezone', label: 'Timezone', placeholder: 'Asia/Kolkata' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Company Settings" onBack={() => navigation.goBack()} />
      <Toast {...toast} onHide={() => setToast(t => ({ ...t, visible: false }))} />
      <ScrollView contentContainerStyle={styles.content}>
        <GlassCard>
          {fields.map(f => (
            <View key={f.key} style={styles.field}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>{f.label}</Text>
              <TextInput
                value={String(form[f.key] || '')}
                onChangeText={v => setForm(p => ({ ...p, [f.key]: v }))}
                placeholder={f.placeholder}
                placeholderTextColor={colors.textMuted}
                keyboardType={f.keyboardType || 'default'}
                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]}
              />
            </View>
          ))}
          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Settings</Text>
          </TouchableOpacity>
        </GlassCard>
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: Spacing.base },
  field: { marginBottom: Spacing.md },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6, letterSpacing: 0.3 },
  input: { borderRadius: Radius.md, borderWidth: 1, padding: 12, fontSize: 14, height: 48 },
  saveBtn: { borderRadius: Radius.md, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.md },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
