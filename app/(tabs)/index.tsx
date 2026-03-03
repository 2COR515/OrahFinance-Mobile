import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { dashboardAPI, incomeAPI, expensesAPI } from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/authStore';

export default function DashboardScreen() {
  const [stats, setStats] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuthStore();

  const fetchStats = useCallback(async () => {
    try {
      const [dashData, incomeData] = await Promise.all([
        dashboardAPI.getStats(),
        incomeAPI.getAll(),
      ]);
      const totalIncome = Array.isArray(incomeData)
        ? incomeData.reduce((sum: number, i: any) => sum + (i.amount || 0), 0)
        : 0;
      const summary = dashData?.data?.summary || {};
      const recentTransactions = dashData?.data?.recentTransactions || [];

      // Merge income into recent transactions
      const incomeTransactions = (Array.isArray(incomeData) ? incomeData : []).slice(0, 5).map((i: any) => ({
        id: i.id,
        type: 'INCOME',
        amount: i.amount,
        category: i.category,
        description: i.source || i.description,
        date: i.date,
      }));

      const allTransactions = [...recentTransactions, ...incomeTransactions]
        .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 8);

      setStats({
        totalIncome,
        totalExpenses: summary.totalExpenses || 0,
        totalSavings: summary.totalSaved || 0,
        recentTransactions: allTransactions,
      });
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  }, [fetchStats]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const formatAmount = (amount: number) => `KSh ${amount.toLocaleString()}`;

  const netCashflow = (stats?.totalIncome || 0) - (stats?.totalExpenses || 0);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>OrahFinance</Text>
          <Text style={styles.subGreeting}>
            {user?.name ? `Hi, ${user.name}` : 'Your financial overview'}
          </Text>
        </View>
        <TouchableOpacity style={styles.planBadge} onPress={() => router.push('/subscription')}>
          <Ionicons name="diamond" size={14} color={Colors.accent} />
          <Text style={styles.planText}>Upgrade</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { borderLeftColor: Colors.success }]}>
          <Text style={styles.statLabel}>TOTAL INCOME</Text>
          <Text style={[styles.statValue, { color: Colors.success }]}>
            {formatAmount(stats?.totalIncome || 0)}
          </Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: Colors.danger }]}>
          <Text style={styles.statLabel}>EXPENSES</Text>
          <Text style={[styles.statValue, { color: Colors.danger }]}>
            {formatAmount(stats?.totalExpenses || 0)}
          </Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: Colors.primary }]}>
          <Text style={styles.statLabel}>SAVINGS</Text>
          <Text style={[styles.statValue, { color: Colors.primary }]}>
            {formatAmount(stats?.totalSavings || 0)}
          </Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: netCashflow >= 0 ? Colors.success : Colors.danger }]}>
          <Text style={styles.statLabel}>NET CASHFLOW</Text>
          <Text style={[styles.statValue, { color: netCashflow >= 0 ? Colors.success : Colors.danger }]}>
            {formatAmount(netCashflow)}
          </Text>
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsRow}>
        {[
          { icon: 'add-circle', label: 'Add Expense', color: Colors.danger, route: '/(tabs)/expenses' },
          { icon: 'cash', label: 'Add Income', color: Colors.success, route: '/(tabs)/income' },
          { icon: 'wallet', label: 'Savings', color: Colors.primary, route: '/(tabs)/savings' },
          { icon: 'pie-chart', label: 'Budgets', color: '#f59e0b', route: '/budgets' },
        ].map((action, i) => (
          <TouchableOpacity key={i} style={styles.actionButton} onPress={() => router.push(action.route as any)}>
            <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
              <Ionicons name={action.icon as any} size={24} color={action.color} />
            </View>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Transactions */}
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      {stats?.recentTransactions?.length > 0 ? (
        stats.recentTransactions.map((tx: any, i: number) => (
          <View key={tx.id || i} style={styles.txRow}>
            <View style={[styles.txIcon, { backgroundColor: tx.type === 'INCOME' ? Colors.success + '20' : Colors.danger + '20' }]}>
              <Ionicons
                name={tx.type === 'INCOME' ? 'arrow-down' : 'arrow-up'}
                size={16}
                color={tx.type === 'INCOME' ? Colors.success : Colors.danger}
              />
            </View>
            <View style={styles.txInfo}>
              <Text style={styles.txDesc}>{tx.description || tx.category || tx.type}</Text>
              <Text style={styles.txDate}>{new Date(tx.date).toLocaleDateString()}</Text>
            </View>
            <Text style={[styles.txAmount, { color: tx.type === 'INCOME' ? Colors.success : Colors.danger }]}>
              {tx.type === 'INCOME' ? '+' : '-'}{formatAmount(tx.amount)}
            </Text>
          </View>
        ))
      ) : (
        <Text style={styles.emptyText}>No transactions yet</Text>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: Spacing.xl, paddingBottom: Spacing.lg },
  greeting: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text },
  subGreeting: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  planBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.surface, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.accent },
  planText: { color: Colors.accent, fontSize: FontSize.sm, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.xl },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, borderLeftWidth: 3 },
  statLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, textTransform: 'uppercase', fontWeight: '600', marginBottom: Spacing.xs },
  statValue: { fontSize: FontSize.xl, fontWeight: 'bold' },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.md },
  actionsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xxl },
  actionButton: { flex: 1, alignItems: 'center', gap: Spacing.sm },
  actionIcon: { width: 50, height: 50, borderRadius: BorderRadius.lg, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '500', textAlign: 'center' },
  txRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm },
  txIcon: { width: 36, height: 36, borderRadius: BorderRadius.full, justifyContent: 'center', alignItems: 'center' },
  txInfo: { flex: 1, marginLeft: Spacing.md },
  txDesc: { color: Colors.text, fontSize: FontSize.md, fontWeight: '500' },
  txDate: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  txAmount: { fontSize: FontSize.md, fontWeight: '600' },
  emptyText: { color: Colors.textMuted, textAlign: 'center', paddingVertical: Spacing.xl },
});
