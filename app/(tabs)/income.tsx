import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { incomeAPI } from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

const CATEGORIES = ['SALARY', 'BUSINESS', 'FREELANCE', 'INVESTMENTS', 'GIFTS', 'REFUNDS', 'SIDE_HUSTLE', 'RENTAL', 'BONUS', 'OTHER'];

const CATEGORY_LABELS: Record<string, string> = {
  SALARY: 'Salary', BUSINESS: 'Business', FREELANCE: 'Freelance', INVESTMENTS: 'Investments',
  GIFTS: 'Gifts', REFUNDS: 'Refunds', SIDE_HUSTLE: 'Side Hustle', RENTAL: 'Rental', BONUS: 'Bonus', OTHER: 'Other',
};

export default function IncomeScreen() {
  const [incomes, setIncomes] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('SALARY');
  const [source, setSource] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchIncomes = useCallback(async () => {
    try { setIncomes(await incomeAPI.getAll()); } catch (e) { console.error(e); }
  }, []);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchIncomes(); setRefreshing(false); }, [fetchIncomes]);
  useEffect(() => { fetchIncomes(); }, [fetchIncomes]);

  const handleAdd = async () => {
    if (!amount || isNaN(Number(amount))) { Alert.alert('Error', 'Enter a valid amount'); return; }
    try {
      await incomeAPI.create({ amount: Number(amount), category, source: source || undefined });
      setShowModal(false); setAmount(''); setSource('');
      fetchIncomes();
    } catch (error: any) {
      if (error.response?.status === 403) Alert.alert('Limit Reached', error.response.data.error);
      else Alert.alert('Error', 'Failed to add income');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await incomeAPI.delete(id); fetchIncomes(); } },
    ]);
  };

  const totalIncome = incomes.reduce((sum, i) => sum + (i.amount || 0), 0);

  return (
    <View style={styles.container}>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Income</Text>
        <Text style={styles.totalAmount}>KSh {totalIncome.toLocaleString()}</Text>
      </View>

      <FlatList
        data={incomes}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>No income recorded yet.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onLongPress={() => handleDelete(item.id)}>
            <View style={styles.rowLeft}>
              <View style={[styles.catDot, { backgroundColor: Colors.success }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowCategory}>{CATEGORY_LABELS[item.category] || item.category}</Text>
                {item.source ? <Text style={styles.rowDesc}>{item.source}</Text> : null}
                <Text style={styles.rowDate}>{new Date(item.date).toLocaleDateString()}</Text>
              </View>
            </View>
            <Text style={styles.rowAmount}>+KSh {item.amount.toLocaleString()}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)}>
        <Ionicons name="add" size={28} color={Colors.white} />
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Add Income</Text>
            <TextInput style={styles.input} placeholder="Amount (KSh)" placeholderTextColor={Colors.textMuted} value={amount} onChangeText={setAmount} keyboardType="numeric" />
            <Text style={styles.label}>Category</Text>
            <FlatList data={CATEGORIES} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(item) => item} style={{ maxHeight: 40, marginBottom: 12 }}
              renderItem={({ item }) => (
                <TouchableOpacity style={[styles.catChip, category === item && styles.catChipActive]} onPress={() => setCategory(item)}>
                  <Text style={[styles.catChipText, category === item && styles.catChipTextActive]}>{CATEGORY_LABELS[item] || item}</Text>
                </TouchableOpacity>
              )}
            />
            <TextInput style={styles.input} placeholder="Source (optional)" placeholderTextColor={Colors.textMuted} value={source} onChangeText={setSource} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}><Text style={styles.saveText}>Save</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  totalCard: { backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, marginTop: Spacing.md, padding: Spacing.lg, borderRadius: BorderRadius.lg, borderLeftWidth: 3, borderLeftColor: Colors.success },
  totalLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, textTransform: 'uppercase', fontWeight: '600' },
  totalAmount: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.success, marginTop: 4 },
  empty: { color: Colors.textMuted, textAlign: 'center', marginTop: 60, fontSize: FontSize.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, marginTop: Spacing.sm, padding: Spacing.lg, borderRadius: BorderRadius.md },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, flex: 1 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  rowCategory: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600' },
  rowDesc: { color: Colors.textSecondary, fontSize: FontSize.sm },
  rowDate: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  rowAmount: { color: Colors.success, fontSize: FontSize.lg, fontWeight: '700' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.success, justifyContent: 'center', alignItems: 'center', elevation: 6 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modal: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.xxl },
  modalTitle: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.lg },
  input: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.lg, color: Colors.text, marginBottom: Spacing.md },
  label: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: '600', marginBottom: Spacing.sm },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm },
  catChipActive: { backgroundColor: Colors.success, borderColor: Colors.success },
  catChipText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  catChipTextActive: { color: Colors.white },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  cancelBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  cancelText: { color: Colors.textSecondary, fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, backgroundColor: Colors.success },
  saveText: { color: Colors.white, fontWeight: '600' },
});
