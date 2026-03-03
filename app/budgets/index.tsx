import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { budgetAPI, expensesAPI } from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

const CATEGORY_LABELS: Record<string, string> = {
  FOOD: 'Food', TRANSPORT: 'Transport', RENT: 'Rent', TITHES: 'Tithes',
  OFFERINGS_SUNDAY: 'Sunday Offering', OFFERINGS_TUESDAY: 'Tuesday Offering',
  OFFERINGS_HONORARIUM: 'Honorarium', OFFERINGS_BRICK_LAYERS: 'Brick Layers',
  COMMUNICATION_BUNDLES: 'Data Bundles', COMMUNICATION_CALLS: 'Phone Calls',
  COMMUNICATION_SMS: 'SMS', OTHER_GIVING_BIRTHDAYS: 'Birthday Gifts',
  OTHER_GIVING_FUNERALS: 'Funeral Contributions', OTHER_GIVING_LUNCH: 'Lunch Treats',
  MISCELLANEOUS: 'Miscellaneous',
};

const CATEGORY_COLORS: Record<string, string> = {
  FOOD: '#f97316', TRANSPORT: '#3b82f6', RENT: '#a855f7', TITHES: '#eab308',
  OFFERINGS_SUNDAY: '#10b981', OFFERINGS_TUESDAY: '#14b8a6', OFFERINGS_HONORARIUM: '#06b6d4',
  OFFERINGS_BRICK_LAYERS: '#6366f1', COMMUNICATION_BUNDLES: '#ec4899', COMMUNICATION_CALLS: '#f43f5e',
  COMMUNICATION_SMS: '#ef4444', OTHER_GIVING_BIRTHDAYS: '#f59e0b', OTHER_GIVING_FUNERALS: '#64748b',
  OTHER_GIVING_LUNCH: '#84cc16', MISCELLANEOUS: '#6b7280',
};

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function BudgetsScreen() {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [spentByCategory, setSpentByCategory] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const [category, setCategory] = useState('FOOD');
  const [amount, setAmount] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const budgetData = await budgetAPI.getAll(selectedMonth, selectedYear);
      setBudgets(Array.isArray(budgetData) ? budgetData : []);

      const startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
      const endDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999).toISOString();
      const expenseData = await expensesAPI.getAll({ startDate, endDate });
      const expenses = Array.isArray(expenseData) ? expenseData : [];
      const grouped: Record<string, number> = {};
      expenses.forEach((e: any) => { grouped[e.category] = (grouped[e.category] || 0) + e.amount; });
      setSpentByCategory(grouped);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [selectedMonth, selectedYear]);

  useEffect(() => { setLoading(true); fetchData(); }, [fetchData]);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchData(); setRefreshing(false); }, [fetchData]);

  const existingCategories = budgets.map((b: any) => b.category);
  const availableCategories = Object.keys(CATEGORY_LABELS).filter(c => !existingCategories.includes(c));

  const handleCreate = async () => {
    if (!amount) { Alert.alert('Error', 'Enter budget amount'); return; }
    try {
      await budgetAPI.create({ category, amount: Number(amount), month: selectedMonth, year: selectedYear });
      setShowModal(false); setAmount('');
      fetchData();
    } catch (error: any) {
      if (error.response?.status === 403) Alert.alert('Upgrade Required', error.response.data?.error || 'Budget limit reached. Upgrade your plan.');
      else if (error.response?.status === 409) Alert.alert('Exists', 'Budget already exists for this category.');
      else Alert.alert('Error', 'Failed to create budget');
    }
  };

  const handleDelete = (id: string, cat: string) => {
    Alert.alert('Delete', `Delete budget for ${CATEGORY_LABELS[cat] || cat}?`, [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await budgetAPI.delete(id); fetchData(); } },
    ]);
  };

  const totalBudget = budgets.reduce((s: number, b: any) => s + b.amount, 0);
  const totalSpent = budgets.reduce((s: number, b: any) => s + (spentByCategory[b.category] || 0), 0);
  const remaining = totalBudget - totalSpent;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Budgets</Text>
        {availableCategories.length > 0 && (
          <TouchableOpacity onPress={() => { setCategory(availableCategories[0]); setShowModal(true); }} style={styles.addBtn}>
            <Ionicons name="add" size={22} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>

      {/* Month Selector */}
      <TouchableOpacity style={styles.monthSelector} onPress={() => setShowMonthPicker(true)}>
        <Ionicons name="calendar-outline" size={18} color={Colors.primary} />
        <Text style={styles.monthText}>{MONTHS[selectedMonth - 1]} {selectedYear}</Text>
        <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
      </TouchableOpacity>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.primary }]}>
          <Text style={styles.summaryLabel}>Budget</Text>
          <Text style={[styles.summaryValue, { color: Colors.text }]}>KSh {totalBudget.toLocaleString()}</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.danger }]}>
          <Text style={styles.summaryLabel}>Spent</Text>
          <Text style={[styles.summaryValue, { color: Colors.danger }]}>KSh {totalSpent.toLocaleString()}</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: remaining >= 0 ? Colors.success : Colors.danger }]}>
          <Text style={styles.summaryLabel}>Left</Text>
          <Text style={[styles.summaryValue, { color: remaining >= 0 ? Colors.success : Colors.danger }]}>KSh {remaining.toLocaleString()}</Text>
        </View>
      </View>

      {/* Budget List */}
      <FlatList
        data={budgets}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="pie-chart-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No Budgets</Text>
            <Text style={styles.emptySubtitle}>No budgets set for {MONTHS[selectedMonth - 1]} {selectedYear}</Text>
            <TouchableOpacity onPress={() => setShowModal(true)} style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>Set your first budget →</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const spent = spentByCategory[item.category] || 0;
          const progress = item.amount > 0 ? Math.min((spent / item.amount) * 100, 100) : 0;
          const isOver = spent > item.amount;
          const isNear = progress >= 80 && !isOver;
          const color = CATEGORY_COLORS[item.category] || Colors.primary;
          const statusColor = isOver ? Colors.danger : isNear ? '#f59e0b' : Colors.success;

          return (
            <TouchableOpacity style={styles.card} onLongPress={() => handleDelete(item.id, item.category)}>
              <View style={styles.cardTop}>
                <View style={styles.cardLeft}>
                  <View style={[styles.catDot, { backgroundColor: color }]}>
                    <Text style={styles.catInitial}>{(CATEGORY_LABELS[item.category] || item.category)[0]}</Text>
                  </View>
                  <View>
                    <Text style={styles.catName}>{CATEGORY_LABELS[item.category] || item.category}</Text>
                    <Text style={styles.catSub}>Monthly budget</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.id, item.category)}>
                  <Ionicons name="trash-outline" size={18} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>

              <View style={styles.amountRow}>
                <Text style={styles.spentAmount}>KSh {spent.toLocaleString()}</Text>
                <Text style={styles.budgetAmount}>/ KSh {item.amount.toLocaleString()}</Text>
              </View>

              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: statusColor }]} />
              </View>

              <View style={styles.statusRow}>
                <Text style={[styles.progressText, { color: statusColor }]}>{progress.toFixed(0)}% used</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                  <Ionicons name={isOver ? 'warning' : isNear ? 'warning' : 'checkmark-circle'} size={12} color={statusColor} />
                  <Text style={[styles.statusText, { color: statusColor }]}>
                    {isOver ? 'Over budget' : isNear ? 'Near limit' : 'On track'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Month Picker Modal */}
      <Modal visible={showMonthPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Select Month</Text>
            <View style={styles.yearRow}>
              <TouchableOpacity onPress={() => setSelectedYear(y => y - 1)}>
                <Ionicons name="chevron-back" size={24} color={Colors.text} />
              </TouchableOpacity>
              <Text style={styles.yearText}>{selectedYear}</Text>
              <TouchableOpacity onPress={() => setSelectedYear(y => y + 1)}>
                <Ionicons name="chevron-forward" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.monthGrid}>
              {MONTHS.map((m, i) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.monthChip, selectedMonth === i + 1 && styles.monthChipActive]}
                  onPress={() => { setSelectedMonth(i + 1); setShowMonthPicker(false); }}
                >
                  <Text style={[styles.monthChipText, selectedMonth === i + 1 && styles.monthChipTextActive]}>{m.substring(0, 3)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.cancelFullBtn} onPress={() => setShowMonthPicker(false)}>
              <Text style={styles.cancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Create Budget Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Add Budget</Text>
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
              <View style={styles.catRow}>
                {availableCategories.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.catChip, category === c && { backgroundColor: CATEGORY_COLORS[c], borderColor: CATEGORY_COLORS[c] }]}
                    onPress={() => setCategory(c)}
                  >
                    <Text style={[styles.catChipText, category === c && { color: Colors.white }]}>{CATEGORY_LABELS[c]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <TextInput
              style={styles.input}
              placeholder="Budget Amount (KSh)"
              placeholderTextColor={Colors.textMuted}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
            <Text style={styles.periodNote}>
              For {MONTHS[selectedMonth - 1]} {selectedYear}
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
                <Text style={styles.saveText}>Add Budget</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingTop: Spacing.xxl, paddingBottom: Spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text },
  addBtn: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  monthSelector: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, alignSelf: 'center', backgroundColor: Colors.surface, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, marginBottom: Spacing.md },
  monthText: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600' },
  summaryRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.md },
  summaryCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderLeftWidth: 3 },
  summaryLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  summaryValue: { fontSize: FontSize.md, fontWeight: 'bold', marginTop: 2 },
  card: { backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, marginBottom: Spacing.md, borderRadius: BorderRadius.lg, padding: Spacing.lg },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  catDot: { width: 40, height: 40, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  catInitial: { color: Colors.white, fontWeight: 'bold', fontSize: FontSize.md },
  catName: { color: Colors.text, fontSize: FontSize.md, fontWeight: '700' },
  catSub: { color: Colors.textMuted, fontSize: FontSize.xs },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: Spacing.sm },
  spentAmount: { color: Colors.text, fontSize: FontSize.xl, fontWeight: '700' },
  budgetAmount: { color: Colors.textMuted, fontSize: FontSize.sm, marginLeft: 4 },
  progressBar: { height: 8, backgroundColor: Colors.background, borderRadius: 4, overflow: 'hidden', marginBottom: Spacing.sm },
  progressFill: { height: '100%', borderRadius: 4 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { fontSize: FontSize.sm, fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
  statusText: { fontSize: FontSize.xs, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { color: Colors.text, fontSize: FontSize.xl, fontWeight: 'bold', marginTop: Spacing.md },
  emptySubtitle: { color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xs },
  emptyBtn: { marginTop: Spacing.lg },
  emptyBtnText: { color: Colors.primary, fontWeight: '600', fontSize: FontSize.md },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modal: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.xxl },
  modalTitle: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.lg },
  label: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: '600', marginBottom: Spacing.sm },
  catRow: { flexDirection: 'row', gap: Spacing.sm, paddingRight: Spacing.lg },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border },
  catChipText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  input: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.lg, color: Colors.text, marginBottom: Spacing.sm },
  periodNote: { color: Colors.textMuted, fontSize: FontSize.sm, marginBottom: Spacing.md },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  cancelBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  cancelFullBtn: { paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, marginTop: Spacing.md },
  cancelText: { color: Colors.textSecondary, fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, backgroundColor: Colors.primary },
  saveText: { color: Colors.white, fontWeight: '600' },
  yearRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  yearText: { color: Colors.text, fontSize: FontSize.xl, fontWeight: 'bold' },
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  monthChip: { width: '30%', paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  monthChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  monthChipText: { color: Colors.textSecondary, fontWeight: '600' },
  monthChipTextActive: { color: Colors.white },
});
