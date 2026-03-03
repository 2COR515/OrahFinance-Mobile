import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import api from '../../src/api/client';
import { Colors, Spacing, FontSize, BorderRadius } from '../../src/constants/theme';

type ReportType = 'summary' | 'expenses' | 'savings';
type ReportFormat = 'pdf' | 'csv';
type DateRange = 'week' | 'month' | 'quarter' | 'year';

const REPORT_TYPES = [
  { id: 'summary' as const, name: 'Financial Summary', desc: 'Overview of income, expenses, and savings', icon: 'wallet-outline' as const, color: '#10b981' },
  { id: 'expenses' as const, name: 'Expenses Report', desc: 'Detailed breakdown by category', icon: 'pie-chart-outline' as const, color: '#f43f5e' },
  { id: 'savings' as const, name: 'Savings Report', desc: 'Progress on all savings goals', icon: 'trending-up-outline' as const, color: '#3b82f6' },
];

const DATE_RANGES = [
  { id: 'week' as const, name: 'This Week' },
  { id: 'month' as const, name: 'This Month' },
  { id: 'quarter' as const, name: 'This Quarter' },
  { id: 'year' as const, name: 'This Year' },
];

export default function ReportsScreen() {
  const [reportType, setReportType] = useState<ReportType>('summary');
  const [reportFormat, setReportFormat] = useState<ReportFormat>('pdf');
  const [dateRange, setDateRange] = useState<DateRange>('month');
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setDownloadSuccess(false);
    try {
      const params = new URLSearchParams({
        type: reportType,
        format: reportFormat,
        range: dateRange,
        currency: 'KES',
      });
      const response = await api.get(`/reports?${params.toString()}`, { responseType: 'arraybuffer' });
      const ext = reportFormat === 'pdf' ? 'pdf' : 'csv';
      const mimeType = reportFormat === 'pdf' ? 'application/pdf' : 'text/csv';

      // Convert arraybuffer to Uint8Array and write using new expo-file-system API
      const bytes = new Uint8Array(response.data);
      const file = new File(Paths.document, `orahfinance-${reportType}-report.${ext}`);
      if (file.exists) file.delete();
      file.create();
      file.write(bytes);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: `OrahFinance ${reportType} Report` });
      } else {
        Alert.alert('Saved', `Report saved successfully.`);
      }
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (error) {
      console.error('Report generation failed:', error);
      Alert.alert('Error', 'Failed to generate report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Reports</Text>
          <Text style={styles.headerSub}>Generate and download financial reports</Text>
        </View>
      </View>

      {/* Report Type */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Report Type</Text>
        {REPORT_TYPES.map((t) => (
          <TouchableOpacity
            key={t.id}
            style={[styles.typeCard, reportType === t.id && { borderColor: t.color, backgroundColor: t.color + '15' }]}
            onPress={() => setReportType(t.id)}
          >
            <View style={[styles.typeIcon, { backgroundColor: t.color + '20' }]}>
              <Ionicons name={t.icon} size={22} color={t.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.typeName, reportType === t.id && { color: Colors.text }]}>{t.name}</Text>
              <Text style={styles.typeDesc}>{t.desc}</Text>
            </View>
            {reportType === t.id && <Ionicons name="checkmark-circle" size={22} color={t.color} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Date Range */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#a855f720' }]}>
            <Ionicons name="calendar-outline" size={18} color="#a855f7" />
          </View>
          <Text style={styles.sectionTitle}>Date Range</Text>
        </View>
        <View style={styles.chipRow}>
          {DATE_RANGES.map((r) => (
            <TouchableOpacity
              key={r.id}
              style={[styles.chip, dateRange === r.id && styles.chipActive]}
              onPress={() => setDateRange(r.id)}
            >
              <Text style={[styles.chipText, dateRange === r.id && styles.chipTextActive]}>{r.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Export Format */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Export Format</Text>
        <View style={styles.formatRow}>
          <TouchableOpacity
            style={[styles.formatCard, reportFormat === 'pdf' && { borderColor: '#f43f5e', backgroundColor: '#f43f5e15' }]}
            onPress={() => setReportFormat('pdf')}
          >
            <Ionicons name="document-text-outline" size={28} color={reportFormat === 'pdf' ? '#f43f5e' : Colors.textMuted} />
            <Text style={[styles.formatName, reportFormat === 'pdf' && { color: '#f43f5e' }]}>PDF</Text>
            <Text style={styles.formatDesc}>Best for printing</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.formatCard, reportFormat === 'csv' && { borderColor: '#10b981', backgroundColor: '#10b98115' }]}
            onPress={() => setReportFormat('csv')}
          >
            <Ionicons name="grid-outline" size={28} color={reportFormat === 'csv' ? '#10b981' : Colors.textMuted} />
            <Text style={[styles.formatName, reportFormat === 'csv' && { color: '#10b981' }]}>CSV</Text>
            <Text style={styles.formatDesc}>For Excel/Sheets</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Generate Button */}
      <TouchableOpacity
        style={[styles.generateBtn, isGenerating && { opacity: 0.6 }]}
        onPress={handleGenerate}
        disabled={isGenerating}
      >
        {isGenerating ? (
          <>
            <ActivityIndicator size="small" color={Colors.white} />
            <Text style={styles.generateText}>Generating Report...</Text>
          </>
        ) : downloadSuccess ? (
          <>
            <Ionicons name="checkmark-circle" size={22} color={Colors.white} />
            <Text style={styles.generateText}>Download Complete!</Text>
          </>
        ) : (
          <>
            <Ionicons name="download-outline" size={22} color={Colors.white} />
            <Text style={styles.generateText}>Generate & Download Report</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Tip */}
      <View style={styles.tipCard}>
        <Text style={styles.tipText}>
          <Text style={{ color: '#06b6d4', fontWeight: '700' }}>Tip: </Text>
          Reports include all your financial data in KSH format.
        </Text>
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
  section: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  sectionIcon: { width: 32, height: 32, borderRadius: BorderRadius.sm, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  typeCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  typeIcon: { width: 44, height: 44, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  typeName: { color: Colors.textSecondary, fontSize: FontSize.md, fontWeight: '700' },
  typeDesc: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: '600' },
  chipTextActive: { color: Colors.white },
  formatRow: { flexDirection: 'row', gap: Spacing.md },
  formatCard: { flex: 1, alignItems: 'center', padding: Spacing.lg, borderRadius: BorderRadius.lg, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, gap: Spacing.xs },
  formatName: { color: Colors.textSecondary, fontSize: FontSize.lg, fontWeight: '700' },
  formatDesc: { color: Colors.textMuted, fontSize: FontSize.xs },
  generateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginHorizontal: Spacing.lg, paddingVertical: Spacing.lg, borderRadius: BorderRadius.lg, backgroundColor: '#0891b2', marginBottom: Spacing.md },
  generateText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: '700' },
  tipCard: { marginHorizontal: Spacing.lg, padding: Spacing.lg, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, borderWidth: 1, borderColor: '#06b6d430' },
  tipText: { color: Colors.textMuted, fontSize: FontSize.sm },
});
