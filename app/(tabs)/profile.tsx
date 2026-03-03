import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { subscriptionAPI, expensesAPI, savingsAPI, budgetAPI } from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const [subscription, setSubscription] = useState<any>(null);
  const [stats, setStats] = useState({ expenses: 0, savings: 0, budgets: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [subData, expData, savData, budData] = await Promise.allSettled([
        subscriptionAPI.get(),
        expensesAPI.getAll(),
        savingsAPI.getAll(),
        budgetAPI.getAll(),
      ]);
      if (subData.status === 'fulfilled') setSubscription(subData.value.subscription);
      setStats({
        expenses: expData.status === 'fulfilled' ? (Array.isArray(expData.value) ? expData.value.length : 0) : 0,
        savings: savData.status === 'fulfilled' ? (Array.isArray(savData.value) ? savData.value.length : 0) : 0,
        budgets: budData.status === 'fulfilled' ? (Array.isArray(budData.value) ? budData.value.length : 0) : 0,
      });
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, []);

  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
    ]);
  };

  const tierColors: Record<string, string> = { FREE: Colors.textMuted, BASIC: '#3b82f6', MEDIUM: '#8b5cf6', PREMIUM: '#f59e0b' };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Profile Header */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name || 'User'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#f43f5e20' }]}>
            <Ionicons name="card-outline" size={20} color="#f43f5e" />
          </View>
          <Text style={styles.statValue}>{stats.expenses}</Text>
          <Text style={styles.statLabel}>Expenses</Text>
        </View>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#10b98120' }]}>
            <Ionicons name="wallet-outline" size={20} color="#10b981" />
          </View>
          <Text style={styles.statValue}>{stats.savings}</Text>
          <Text style={styles.statLabel}>Savings</Text>
        </View>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#6366f120' }]}>
            <Ionicons name="pie-chart-outline" size={20} color="#6366f1" />
          </View>
          <Text style={styles.statValue}>{stats.budgets}</Text>
          <Text style={styles.statLabel}>Budgets</Text>
        </View>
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
        { icon: 'pie-chart', label: 'Budgets', route: '/budgets' },
        { icon: 'bar-chart', label: 'Reports', route: '/reports' },
        { icon: 'settings', label: 'Settings', route: '/settings' },
        { icon: 'help-circle', label: 'Help & Support', route: '/help' },
        { icon: 'information-circle', label: 'About', route: '/about' },
      ].map((item, i) => (
        <TouchableOpacity key={i} style={styles.menuItem} onPress={() => router.push(item.route as any)}>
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
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  statCard: { flex: 1, alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  statIcon: { width: 40, height: 40, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.sm },
  statValue: { color: Colors.text, fontSize: FontSize.xxl, fontWeight: 'bold' },
  statLabel: { color: Colors.textMuted, fontSize: FontSize.xs, fontWeight: '600', marginTop: 2 },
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
