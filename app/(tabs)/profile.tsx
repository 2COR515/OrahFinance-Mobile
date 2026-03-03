import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { subscriptionAPI } from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const [subscription, setSubscription] = useState<any>(null);

  useEffect(() => {
    subscriptionAPI.get().then((data) => setSubscription(data.subscription)).catch(() => {});
  }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
    ]);
  };

  const tierColors: Record<string, string> = { FREE: Colors.textMuted, BASIC: '#3b82f6', MEDIUM: '#8b5cf6', PREMIUM: Colors.accent };

  return (
    <ScrollView style={styles.container}>
      {/* User Info */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name || 'User'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Subscription */}
      <TouchableOpacity style={styles.subscriptionCard} onPress={() => router.push('/subscription')}>
        <View style={styles.subLeft}>
          <Ionicons name="diamond" size={24} color={tierColors[subscription?.tier || 'FREE']} />
          <View>
            <Text style={styles.subTier}>{subscription?.tier || 'FREE'} Plan</Text>
            <Text style={styles.subStatus}>{subscription?.isActive ? 'Active' : 'Inactive'}</Text>
          </View>
        </View>
        <View style={styles.upgradeBadge}>
          <Text style={styles.upgradeText}>{subscription?.tier === 'PREMIUM' ? 'Manage' : 'Upgrade'}</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
        </View>
      </TouchableOpacity>

      {/* Menu Items */}
      {[
        { icon: 'bar-chart', label: 'Reports', route: '/reports' },
        { icon: 'settings', label: 'Settings', route: '/settings' },
        { icon: 'help-circle', label: 'Help & Support', route: null },
        { icon: 'information-circle', label: 'About', route: null },
      ].map((item, i) => (
        <TouchableOpacity key={i} style={styles.menuItem} onPress={() => item.route && router.push(item.route as any)}>
          <View style={styles.menuLeft}>
            <Ionicons name={item.icon as any} size={22} color={Colors.textSecondary} />
            <Text style={styles.menuLabel}>{item.label}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      ))}

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out" size={22} color={Colors.danger} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.lg },
  profileCard: { alignItems: 'center', paddingVertical: Spacing.xxxl },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  avatarText: { color: Colors.white, fontSize: FontSize.xxxl, fontWeight: 'bold' },
  name: { color: Colors.text, fontSize: FontSize.xxl, fontWeight: 'bold' },
  email: { color: Colors.textSecondary, fontSize: FontSize.md, marginTop: 4 },
  subscriptionCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.xl, borderWidth: 1, borderColor: Colors.border },
  subLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  subTier: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '700' },
  subStatus: { color: Colors.textSecondary, fontSize: FontSize.sm },
  upgradeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  upgradeText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '600' },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.sm },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  menuLabel: { color: Colors.text, fontSize: FontSize.md },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.danger + '15', borderRadius: BorderRadius.md, padding: Spacing.lg, marginTop: Spacing.xl },
  logoutText: { color: Colors.danger, fontSize: FontSize.md, fontWeight: '600' },
});
