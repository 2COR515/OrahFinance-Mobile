import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { expensesAPI } from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

const CATEGORIES = ['FOOD', 'TRANSPORT', 'RENT', 'TITHES', 'COMMUNICATION_BUNDLES', 'COMMUNICATION_CALLS', 'COMMUNICATION_SMS', 'OFFERINGS_SUNDAY', 'OFFERINGS_TUESDAY', 'OFFERINGS_HONORARIUM', 'OFFERINGS_BRICK_LAYERS', 'OTHER_GIVING_BIRTHDAYS', 'OTHER_GIVING_FUNERALS', 'OTHER_GIVING_LUNCH', 'MISCELLANEOUS'];

const CATEGORY_LABELS: Record<string, string> = {
  FOOD: 'Food', TRANSPORT: 'Transport', RENT: 'Rent', TITHES: 'Tithes',
  COMMUNICATION_BUNDLES: 'Bundles', COMMUNICATION_CALLS: 'Calls', COMMUNICATION_SMS: 'SMS',
  OFFERINGS_SUNDAY: 'Sunday', OFFERINGS_TUESDAY: 'Tuesday', OFFERINGS_HONORARIUM: 'Honorarium',
  OFFERINGS_BRICK_LAYERS: 'Brick Layers', OTHER_GIVING_BIRTHDAYS: 'Birthdays',
  OTHER_GIVING_FUNERALS: 'Funerals', OTHER_GIVING_LUNCH: 'Lunch', MISCELLANEOUS: 'Misc',
};

export default function ExpensesScreen() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [description, setDescription] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchExpenses = useCallback(async () => {
    try {
      const data = await expensesAPI.getAll();
      setExpenses(data);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchExpenses();
    setRefreshing(false);
  }, [fetchExpenses]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleAdd = async () => {
    if (!amount || isNaN(Number(amount))) {
      Alert.alert('Error', 'Enter a valid amount');
      return;
    }
    try {
      await expensesAPI.create({ amount: Number(amount), category, description: description || undefined });
      setShowModal(false);
      setAmount('');
      setDescription('');
      fetchExpenses();
    } catch (error: any) {
      if (error.response?.status === 403) {
        Alert.alert('Limit Reached', error.response.data.error || 'Upgrade your plan to add more expenses');
      } else {
        Alert.alert('Error', 'Failed to add expense');
      }
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await expensesAPI.delete(id);
        fetchExpenses();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>No expenses yet. Tap + to add one.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onLongPress={() => handleDelete(item.id)}>
            <View style={styles.rowLeft}>
              <View style={[styles.catDot, { backgroundColor: Colors.danger }]} />
              <View>
                <Text style={styles.rowCategory}>{CATEGORY_LABELS[item.category] || item.category}</Text>
                {item.description && <Text style={styles.rowDesc}>{item.description}</Text>}
                <Text style={styles.rowDate}>{new Date(item.date).toLocaleDateString()}</Text>
              </View>
            </View>
            <Text style={styles.rowAmount}>KSh {(item.amount / 100).toLocaleString()}</Text>
          </TouchableOpacity>
        )}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)}>
        <Ionicons name="add" size={28} color={Colors.white} />
      </TouchableOpacity>

      {/* Add Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Add Expense</Text>
            <TextInput style={styles.input} placeholder="Amount (KSh)" placeholderTextColor={Colors.textMuted} value={amount} onChangeText={setAmount} keyboardType="numeric" />
            <Text style={styles.label}>Category</Text>
            <FlatList
              data={CATEGORIES}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item}
              style={{ maxHeight: 40, marginBottom: 12 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.catChip, category === item && styles.catChipActive]}
                  onPress={() => setCategory(item)}
                >
                  <Text style={[styles.catChipText, category === item && styles.catChipTextActive]}>
                    {CATEGORY_LABELS[item] || item}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <TextInput style={styles.input} placeholder="Description (optional)" placeholderTextColor={Colors.textMuted} value={description} onChangeText={setDescription} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveText}>Save</Text>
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
  empty: { color: Colors.textMuted, textAlign: 'center', marginTop: 60, fontSize: FontSize.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, marginTop: Spacing.sm, padding: Spacing.lg, borderRadius: BorderRadius.md },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  rowCategory: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600' },
  rowDesc: { color: Colors.textSecondary, fontSize: FontSize.sm },
  rowDate: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  rowAmount: { color: Colors.danger, fontSize: FontSize.lg, fontWeight: '700' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modal: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.xxl },
  modalTitle: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.lg },
  input: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.lg, color: Colors.text, marginBottom: Spacing.md },
  label: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: '600', marginBottom: Spacing.sm },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catChipText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  catChipTextActive: { color: Colors.white },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  cancelBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  cancelText: { color: Colors.textSecondary, fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, backgroundColor: Colors.primary },
  saveText: { color: Colors.white, fontWeight: '600' },
});
