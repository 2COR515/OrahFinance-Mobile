import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About</Text>
      </View>

      {/* App Info */}
      <View style={styles.appCard}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>O</Text>
        </View>
        <Text style={styles.appName}>OrahFinance</Text>
        <Text style={styles.appVersion}>Version 1.0.0</Text>
        <Text style={styles.appTagline}>Your personal finance companion</Text>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About OrahFinance</Text>
        <Text style={styles.description}>
          OrahFinance is a comprehensive personal finance management app designed to help you take control of your money. Track expenses, manage savings goals, set budgets, and generate detailed financial reports — all in one place.
        </Text>
        <Text style={[styles.description, { marginTop: Spacing.md }]}>
          Built with simplicity and security in mind, OrahFinance makes it easy to understand your spending habits and work towards your financial goals.
        </Text>
      </View>

      {/* Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        {[
          { icon: 'card-outline' as const, title: 'Expense Tracking', desc: 'Categorize and track all your spending' },
          { icon: 'cash-outline' as const, title: 'Income Management', desc: 'Record and monitor all income sources' },
          { icon: 'wallet-outline' as const, title: 'Savings Goals', desc: 'Set targets and track your progress' },
          { icon: 'pie-chart-outline' as const, title: 'Budgets', desc: 'Set spending limits by category' },
          { icon: 'document-text-outline' as const, title: 'Reports', desc: 'Generate PDF & CSV financial reports' },
          { icon: 'phone-portrait-outline' as const, title: 'M-Pesa Integration', desc: 'Pay subscriptions via M-Pesa' },
        ].map((f, i) => (
          <View key={i} style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Ionicons name={f.icon} size={20} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Links */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal</Text>
        {[
          { label: 'Terms of Service', url: 'https://orahfinance.com/terms' },
          { label: 'Privacy Policy', url: 'https://orahfinance.com/privacy' },
          { label: 'Open Source Licenses', url: null },
        ].map((link, i) => (
          <TouchableOpacity
            key={i}
            style={styles.linkRow}
            onPress={() => link.url && Linking.openURL(link.url)}
          >
            <Text style={styles.linkText}>{link.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Credits */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Made with ❤️ in Kenya</Text>
        <Text style={styles.footerCopy}>© 2024 OrahFinance. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl, paddingBottom: Spacing.lg },
  backBtn: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text },
  appCard: { alignItems: 'center', paddingVertical: Spacing.xxxl, marginHorizontal: Spacing.lg, backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, marginBottom: Spacing.xl, borderWidth: 1, borderColor: Colors.border },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  logoText: { color: Colors.white, fontSize: 36, fontWeight: 'bold' },
  appName: { color: Colors.text, fontSize: FontSize.xxxl, fontWeight: 'bold' },
  appVersion: { color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xs },
  appTagline: { color: Colors.textSecondary, fontSize: FontSize.md, marginTop: Spacing.sm },
  section: { marginHorizontal: Spacing.lg, marginBottom: Spacing.xl },
  sectionTitle: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '700', marginBottom: Spacing.md },
  description: { color: Colors.textSecondary, fontSize: FontSize.md, lineHeight: 22 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  featureIcon: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: Colors.primary + '15', justifyContent: 'center', alignItems: 'center' },
  featureTitle: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600' },
  featureDesc: { color: Colors.textMuted, fontSize: FontSize.sm, marginTop: 2 },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  linkText: { color: Colors.text, fontSize: FontSize.md, fontWeight: '500' },
  footer: { alignItems: 'center', paddingVertical: Spacing.xxl },
  footerText: { color: Colors.textSecondary, fontSize: FontSize.md },
  footerCopy: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: Spacing.xs },
});
