import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

const CURRENCIES = [
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'TZS', name: 'Tanzanian Shilling', symbol: 'TSh' },
  { code: 'UGX', name: 'Ugandan Shilling', symbol: 'USh' },
];

export default function SettingsScreen() {
  const [selectedCurrency, setSelectedCurrency] = useState('KES');
  const [notifications, setNotifications] = useState({
    email: true,
    budgetAlerts: true,
    savingsReminders: true,
    weeklyReports: false,
  });
  const [showBalance, setShowBalance] = useState(true);
  const [saved, setSaved] = useState(false);

  const showSaved = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const toggleNotification = (key: string) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
    showSaved();
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data. This action cannot be undone.',
      [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => Alert.alert('Info', 'Contact support to delete your account.') }]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSub}>Customize your OrahFinance experience</Text>
        </View>
        {saved && (
          <View style={styles.savedBadge}>
            <Ionicons name="checkmark" size={14} color={Colors.success} />
            <Text style={styles.savedText}>Saved!</Text>
          </View>
        )}
      </View>

      {/* Subscription */}
      <TouchableOpacity style={styles.subscriptionCard} onPress={() => router.push('/subscription')}>
        <View style={styles.subLeft}>
          <View style={[styles.iconBox, { backgroundColor: '#f59e0b20' }]}>
            <Ionicons name="diamond" size={22} color="#f59e0b" />
          </View>
          <View>
            <Text style={styles.subTitle}>Subscription</Text>
            <Text style={styles.subDesc}>Manage your plan and billing</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      </TouchableOpacity>

      {/* Currency */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.iconBox, { backgroundColor: '#10b98120' }]}>
            <Ionicons name="globe-outline" size={20} color="#10b981" />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Currency</Text>
            <Text style={styles.sectionDesc}>Choose your default currency</Text>
          </View>
        </View>
        <View style={styles.currencyGrid}>
          {CURRENCIES.map((c) => (
            <TouchableOpacity
              key={c.code}
              style={[styles.currencyCard, selectedCurrency === c.code && styles.currencyCardActive]}
              onPress={() => { setSelectedCurrency(c.code); showSaved(); }}
            >
              <Text style={[styles.currencySymbol, selectedCurrency === c.code && { color: Colors.primary }]}>{c.symbol}</Text>
              <Text style={[styles.currencyCode, selectedCurrency === c.code && { color: Colors.text }]}>{c.code}</Text>
              <Text style={styles.currencyName} numberOfLines={1}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.iconBox, { backgroundColor: '#3b82f620' }]}>
            <Ionicons name="notifications-outline" size={20} color="#3b82f6" />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Notifications</Text>
            <Text style={styles.sectionDesc}>Manage your notification preferences</Text>
          </View>
        </View>
        {[
          { key: 'email', label: 'Email Notifications', desc: 'Receive updates via email' },
          { key: 'budgetAlerts', label: 'Budget Alerts', desc: 'Get notified when approaching budget limits' },
          { key: 'savingsReminders', label: 'Savings Reminders', desc: 'Reminders to make savings deposits' },
          { key: 'weeklyReports', label: 'Weekly Reports', desc: 'Receive weekly spending summaries' },
        ].map((item) => (
          <View key={item.key} style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>{item.label}</Text>
              <Text style={styles.toggleDesc}>{item.desc}</Text>
            </View>
            <Switch
              value={notifications[item.key as keyof typeof notifications]}
              onValueChange={() => toggleNotification(item.key)}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
        ))}
      </View>

      {/* Privacy & Security */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.iconBox, { backgroundColor: '#f43f5e20' }]}>
            <Ionicons name="shield-outline" size={20} color="#f43f5e" />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Privacy & Security</Text>
            <Text style={styles.sectionDesc}>Manage your account security</Text>
          </View>
        </View>

        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleLabel}>Show Balance on Dashboard</Text>
            <Text style={styles.toggleDesc}>Display your total balance prominently</Text>
          </View>
          <Switch
            value={showBalance}
            onValueChange={(v) => { setShowBalance(v); showSaved(); }}
            trackColor={{ false: Colors.border, true: Colors.primary }}
            thumbColor={Colors.white}
          />
        </View>

        <TouchableOpacity style={styles.toggleRow} onPress={() => router.push('/(auth)/forgot-password')}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleLabel}>Change Password</Text>
            <Text style={styles.toggleDesc}>Update your account password</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteRow} onPress={handleDeleteAccount}>
          <View style={{ flex: 1 }}>
            <Text style={styles.deleteLabel}>Delete Account</Text>
            <Text style={styles.deleteDesc}>Permanently delete your account and data</Text>
          </View>
          <Text style={styles.deleteBtn}>Delete</Text>
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.footer}>
        <Text style={styles.footerTitle}>OrahFinance v1.0.0</Text>
        <Text style={styles.footerSub}>© 2024 OrahFinance. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl, paddingBottom: Spacing.lg },
  backBtn: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text },
  headerSub: { fontSize: FontSize.sm, color: Colors.textMuted },
  savedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.success + '20', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.md },
  savedText: { color: Colors.success, fontSize: FontSize.sm, fontWeight: '600' },
  subscriptionCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: Spacing.lg, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  subLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  subTitle: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '700' },
  subDesc: { color: Colors.textMuted, fontSize: FontSize.sm },
  section: { marginHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  iconBox: { width: 40, height: 40, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '700' },
  sectionDesc: { color: Colors.textMuted, fontSize: FontSize.sm },
  currencyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  currencyCard: { width: '23%', padding: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  currencyCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '15' },
  currencySymbol: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.textMuted },
  currencyCode: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textSecondary, marginTop: 2 },
  currencyName: { fontSize: 9, color: Colors.textMuted, marginTop: 1 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  toggleLabel: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600' },
  toggleDesc: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  deleteRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f43f5e10', borderRadius: BorderRadius.md, padding: Spacing.lg, borderWidth: 1, borderColor: '#f43f5e30' },
  deleteLabel: { color: '#f43f5e', fontSize: FontSize.md, fontWeight: '600' },
  deleteDesc: { color: '#f43f5e80', fontSize: FontSize.xs, marginTop: 2 },
  deleteBtn: { color: '#f43f5e', fontSize: FontSize.sm, fontWeight: '700', backgroundColor: '#f43f5e20', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md },
  footer: { alignItems: 'center', paddingVertical: Spacing.xxl },
  footerTitle: { color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: '600' },
  footerSub: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 4 },
});
