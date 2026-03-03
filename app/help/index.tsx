import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

const FAQ = [
  { q: 'How do I track my expenses?', a: 'Go to the Expenses tab, tap the + button, enter the amount, select a category, and optionally add a description.' },
  { q: 'How do I set a budget?', a: 'Navigate to Budgets from the dashboard or profile menu. Tap "Add Budget", select a category, set your limit, and it will track your spending against that budget.' },
  { q: 'How do savings goals work?', a: 'Create a savings goal with a target amount in the Savings tab. Make deposits anytime and track your progress with visual indicators.' },
  { q: 'Can I generate reports?', a: 'Yes! Go to Reports from your profile. Choose a report type (Summary, Expenses, or Savings), select a date range and format (PDF/CSV), then download.' },
  { q: 'How do I upgrade my plan?', a: 'Go to Profile → Subscription or Settings → Subscription to view available plans. You can pay via M-Pesa or other methods.' },
  { q: 'What are the subscription tiers?', a: 'FREE: Basic features with limited budgets & savings goals.\nBASIC (KSh 50/mo): More budgets, goals, and email reports.\nMEDIUM (KSh 100/mo): Expanded limits and priority support.\nPREMIUM (KSh 200/mo): Unlimited everything with all features.' },
  { q: 'Is my data secure?', a: 'Yes. All data is encrypted in transit and at rest. We use industry-standard security practices to protect your financial information.' },
  { q: 'How do I delete my account?', a: 'Go to Settings → Privacy & Security → Delete Account. Note that this action is permanent and cannot be undone.' },
];

export default function HelpScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Help & Support</Text>
          <Text style={styles.headerSub}>Find answers and get assistance</Text>
        </View>
      </View>

      {/* Contact Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Us</Text>
        <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL('mailto:support@orahfinance.com')}>
          <View style={[styles.iconBox, { backgroundColor: '#3b82f620' }]}>
            <Ionicons name="mail-outline" size={22} color="#3b82f6" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.contactTitle}>Email Support</Text>
            <Text style={styles.contactDesc}>support@orahfinance.com</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL('https://wa.me/254700000000')}>
          <View style={[styles.iconBox, { backgroundColor: '#22c55e20' }]}>
            <Ionicons name="logo-whatsapp" size={22} color="#22c55e" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.contactTitle}>WhatsApp</Text>
            <Text style={styles.contactDesc}>Chat with us on WhatsApp</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* FAQ */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        {FAQ.map((item, i) => (
          <View key={i} style={styles.faqCard}>
            <View style={styles.faqHeader}>
              <Ionicons name="help-circle-outline" size={18} color={Colors.primary} />
              <Text style={styles.faqQuestion}>{item.q}</Text>
            </View>
            <Text style={styles.faqAnswer}>{item.a}</Text>
          </View>
        ))}
      </View>

      {/* Feedback */}
      <View style={styles.feedbackCard}>
        <Ionicons name="chatbubbles-outline" size={32} color={Colors.primary} />
        <Text style={styles.feedbackTitle}>Have feedback?</Text>
        <Text style={styles.feedbackDesc}>We'd love to hear from you. Your suggestions help us improve OrahFinance.</Text>
        <TouchableOpacity style={styles.feedbackBtn} onPress={() => Linking.openURL('mailto:feedback@orahfinance.com?subject=App Feedback')}>
          <Text style={styles.feedbackBtnText}>Send Feedback</Text>
        </TouchableOpacity>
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
  section: { marginHorizontal: Spacing.lg, marginBottom: Spacing.xl },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  contactCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  iconBox: { width: 44, height: 44, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  contactTitle: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600' },
  contactDesc: { color: Colors.textMuted, fontSize: FontSize.sm, marginTop: 2 },
  faqCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  faqHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  faqQuestion: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600', flex: 1 },
  faqAnswer: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 20 },
  feedbackCard: { alignItems: 'center', marginHorizontal: Spacing.lg, backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xxl, borderWidth: 1, borderColor: Colors.border },
  feedbackTitle: { color: Colors.text, fontSize: FontSize.xl, fontWeight: 'bold', marginTop: Spacing.md },
  feedbackDesc: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center', marginTop: Spacing.sm, marginBottom: Spacing.lg },
  feedbackBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.md, borderRadius: BorderRadius.md },
  feedbackBtnText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.md },
});
