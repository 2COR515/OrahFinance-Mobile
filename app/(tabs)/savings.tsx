import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { savingsAPI } from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

export default function SavingsScreen() {
  const [savings, setSavings] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('EMERGENCY');
  const [goalAmount, setGoalAmount] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchSavings = useCallback(async () => {
    try { setSavings(await savingsAPI.getAll()); } catch (e) { console.error(e); }
  }, []);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchSavings(); setRefreshing(false); }, [fetchSavings]);
  useEffect(() => { fetchSavings(); }, [fetchSavings]);

  const handleCreate = async () => {
    if (!name || !goalAmount) { Alert.alert('Error', 'Fill in all fields'); return; }
    try {
      await savingsAPI.create({ name, type, goalAmount: Number(goalAmount) });
      setShowModal(false); setName(''); setGoalAmount('');
      fetchSavings();
    } catch (error: any) {
      if (error.response?.status === 403) Alert.alert('Limit Reached', error.response.data.error);
      else Alert.alert('Error', 'Failed to create goal');
    }
  };

  const handleDeposit = async () => {
    if (!depositAmount) return;
    try {
      await savingsAPI.deposit(selectedGoal.id, { amount: Number(depositAmount) });
      setShowDepositModal(false); setDepositAmount('');
      fetchSavings();
    } catch (e) { Alert.alert('Error', 'Failed to deposit'); }
  };

  const handleDelete = (id: string, goalName: string) => {
    Alert.alert('Delete', `Delete "${goalName}"?`, [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await savingsAPI.delete(id); fetchSavings(); } },
    ]);
  };

  const getProgress = (saved: number, goal: number) => goal > 0 ? Math.min((saved / goal) * 100, 100) : 0;
  const totalSaved = savings.reduce((sum, s) => sum + (s.amountSaved || 0), 0);

  const TYPE_COLORS: Record<string, string> = { EMERGENCY: Colors.danger, SINKING: '#f59e0b', LONG_TERM: Colors.success };

  return (
    <View style={styles.container}>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Saved</Text>
        <Text style={styles.totalAmount}>KSh {totalSaved.toLocaleString()}</Text>
      </View>

      <FlatList
        data={savings}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>No savings goals yet.</Text>}
        renderItem={({ item }) => {
          const progress = getProgress(item.amountSaved, item.goalAmount);
          const typeColor = TYPE_COLORS[item.type] || Colors.primary;
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => { setSelectedGoal(item); setShowDepositModal(true); }}
              onLongPress={() => handleDelete(item.id, item.name)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardName}>{item.name}</Text>
                <View style={[styles.typeBadge, { backgroundColor: typeColor + '20' }]}>
                  <Text style={[styles.typeText, { color: typeColor }]}>{item.type.replace('_', ' ')}</Text>
                </View>
              </View>
              <View style={styles.progressRow}>
                <Text style={styles.savedText}>KSh {item.amountSaved.toLocaleString()}</Text>
                <Text style={styles.goalText}>/ KSh {item.goalAmount.toLocaleString()}</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: typeColor }]} />
              </View>
              <Text style={styles.progressPercent}>{progress.toFixed(0)}% complete</Text>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)}>
        <Ionicons name="add" size={28} color={Colors.white} />
      </TouchableOpacity>

      {/* Create Goal Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>New Savings Goal</Text>
            <TextInput style={styles.input} placeholder="Goal Name" placeholderTextColor={Colors.textMuted} value={name} onChangeText={setName} />
            <Text style={styles.label}>Type</Text>
            <View style={styles.typeRow}>
              {['EMERGENCY', 'SINKING', 'LONG_TERM'].map((t) => (
                <TouchableOpacity key={t} style={[styles.catChip, type === t && { backgroundColor: TYPE_COLORS[t], borderColor: TYPE_COLORS[t] }]} onPress={() => setType(t)}>
                  <Text style={[styles.catChipText, type === t && styles.catChipTextActive]}>{t.replace('_', ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} placeholder="Goal Amount (KSh)" placeholderTextColor={Colors.textMuted} value={goalAmount} onChangeText={setGoalAmount} keyboardType="numeric" />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}><Text style={styles.saveText}>Create</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Deposit Modal */}
      <Modal visible={showDepositModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Deposit to {selectedGoal?.name}</Text>
            <TextInput style={styles.input} placeholder="Amount (KSh)" placeholderTextColor={Colors.textMuted} value={depositAmount} onChangeText={setDepositAmount} keyboardType="numeric" />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowDepositModal(false)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleDeposit}><Text style={styles.saveText}>Deposit</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  totalCard: { backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, marginTop: Spacing.md, padding: Spacing.lg, borderRadius: BorderRadius.lg, borderLeftWidth: 3, borderLeftColor: Colors.primary },
  totalLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, textTransform: 'uppercase', fontWeight: '600' },
  totalAmount: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.primary, marginTop: 4 },
  empty: { color: Colors.textMuted, textAlign: 'center', marginTop: 60, fontSize: FontSize.md },
  card: { backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, marginTop: Spacing.md, padding: Spacing.lg, borderRadius: BorderRadius.lg },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  cardName: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '700' },
  typeBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  typeText: { fontSize: FontSize.xs, fontWeight: '600' },
  progressRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: Spacing.sm },
  savedText: { color: Colors.text, fontSize: FontSize.xl, fontWeight: '700' },
  goalText: { color: Colors.textMuted, fontSize: FontSize.sm, marginLeft: 4 },
  progressBar: { height: 8, backgroundColor: Colors.background, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressPercent: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: Spacing.xs },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modal: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.xxl },
  modalTitle: { fontSize: FontSize.xxl, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.lg },
  input: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.lg, color: Colors.text, marginBottom: Spacing.md },
  label: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: '600', marginBottom: Spacing.sm },
  typeRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border },
  catChipText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  catChipTextActive: { color: Colors.white },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  cancelBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  cancelText: { color: Colors.textSecondary, fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, backgroundColor: Colors.primary },
  saveText: { color: Colors.white, fontWeight: '600' },
});
