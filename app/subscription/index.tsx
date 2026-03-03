import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { subscriptionAPI } from '../../src/api/client';
import { TIERS } from '../../src/constants/subscription';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

type TierKey = 'BASIC' | 'MEDIUM' | 'PREMIUM';

export default function SubscriptionScreen() {
  const [selectedTier, setSelectedTier] = useState<TierKey>('MEDIUM');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSub, setCurrentSub] = useState<any>(null);

  useEffect(() => {
    subscriptionAPI.get().then((d) => setCurrentSub(d.subscription)).catch(() => {});
  }, []);

  const handleSubscribe = async () => {
    if (!phoneNumber) { Alert.alert('Error', 'Enter your M-Pesa phone number'); return; }
    setLoading(true);
    try {
      const result = await subscriptionAPI.payWithMpesa(selectedTier, phoneNumber);
      Alert.alert('Payment Initiated', result.message || 'Check your phone for the M-Pesa prompt', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Payment Failed', error.response?.data?.error || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Choose Your Plan</Text>
      <Text style={styles.subheading}>Unlock the full power of OrahFinance</Text>

      {/* Current Plan */}
      {currentSub && (
        <View style={styles.currentPlan}>
          <Text style={styles.currentLabel}>Current Plan</Text>
          <Text style={styles.currentTier}>{currentSub.tier} {currentSub.isActive ? '✅' : '❌'}</Text>
        </View>
      )}

      {/* Tier Cards */}
      {(Object.entries(TIERS) as [TierKey, typeof TIERS.BASIC][]).map(([key, tier]) => (
        <TouchableOpacity
          key={key}
          style={[styles.tierCard, selectedTier === key && { borderColor: tier.color, borderWidth: 2 }]}
          onPress={() => setSelectedTier(key)}
        >
          <View style={styles.tierHeader}>
            <Text style={styles.tierIcon}>{tier.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.tierName}>{tier.name}</Text>
              <Text style={styles.tierPrice}>KSh {tier.price}<Text style={styles.perMonth}>/month</Text></Text>
            </View>
            {selectedTier === key && (
              <Ionicons name="checkmark-circle" size={28} color={tier.color} />
            )}
          </View>
          <View style={styles.features}>
            {tier.features.map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <Ionicons name="checkmark" size={16} color={Colors.success} />
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>
      ))}

      {/* Payment Section */}
      <View style={styles.paymentSection}>
        <Text style={styles.payTitle}>Pay with M-Pesa</Text>
        <TextInput
          style={styles.input}
          placeholder="M-Pesa Phone (e.g., 0712345678)"
          placeholderTextColor={Colors.textMuted}
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />
        <TouchableOpacity
          style={[styles.payButton, { backgroundColor: TIERS[selectedTier].color }]}
          onPress={handleSubscribe}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.payButtonText}>
              Subscribe to {TIERS[selectedTier].name} — KSh {TIERS[selectedTier].price}/mo
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Cancel */}
      {currentSub?.isActive && currentSub?.tier !== 'FREE' && (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => {
            Alert.alert('Cancel Subscription', 'Are you sure?', [
              { text: 'No' },
              { text: 'Yes, Cancel', style: 'destructive', onPress: async () => {
                await subscriptionAPI.cancel();
                Alert.alert('Cancelled', 'Your subscription has been cancelled');
                router.back();
              }},
            ]);
          }}
        >
          <Text style={styles.cancelText}>Cancel Subscription</Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.xl },
  heading: { fontSize: FontSize.xxxl, fontWeight: 'bold', color: Colors.text, textAlign: 'center' },
  subheading: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xxl },
  currentPlan: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.lg },
  currentLabel: { color: Colors.textSecondary, fontSize: FontSize.sm },
  currentTier: { color: Colors.text, fontSize: FontSize.md, fontWeight: '700' },
  tierCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  tierHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  tierIcon: { fontSize: 32 },
  tierName: { color: Colors.text, fontSize: FontSize.xl, fontWeight: '700' },
  tierPrice: { color: Colors.primary, fontSize: FontSize.xxl, fontWeight: '800' },
  perMonth: { fontSize: FontSize.sm, fontWeight: '400', color: Colors.textSecondary },
  features: { gap: Spacing.xs },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  featureText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  paymentSection: { marginTop: Spacing.lg, gap: Spacing.md },
  payTitle: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '700' },
  input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.lg, color: Colors.text },
  payButton: { borderRadius: BorderRadius.md, paddingVertical: Spacing.lg, alignItems: 'center' },
  payButtonText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '700' },
  cancelButton: { marginTop: Spacing.xl, alignItems: 'center', padding: Spacing.md },
  cancelText: { color: Colors.danger, fontSize: FontSize.md },
});
