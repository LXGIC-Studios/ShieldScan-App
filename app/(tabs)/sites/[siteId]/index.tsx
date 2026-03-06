import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, getScoreColor, getScoreGrade, getSeverityColor } from '../../../../constants/theme';
import { getSite, triggerScan, getScanHistory } from '../../../../lib/api';

export default function SiteDetailScreen() {
  const insets = useSafeAreaInsets();
  const { siteId } = useLocalSearchParams<{ siteId: string }>();
  const router = useRouter();
  const [site, setSite] = useState<any>(null);
  const [scans, setScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [siteRes, scansRes] = await Promise.all([
          getSite(siteId!),
          getScanHistory(siteId!),
        ]);
        setSite(siteRes.data?.site || siteRes.data);
        setScans(scansRes.data?.scans || scansRes.data || []);
      } catch (e) {}
      setLoading(false);
    }
    load();
  }, [siteId]);

  const handleScan = async () => {
    setScanning(true);
    try {
      await triggerScan(siteId!);
      Alert.alert('Scan Started', 'Results will appear shortly.');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed');
    }
    setScanning(false);
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!site) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Site not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const score = site.security_score || 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
    >
      {/* Back button */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>

      {/* Site Header */}
      <View style={styles.headerCard}>
        <View style={[styles.bigScore, { borderColor: getScoreColor(score) }]}>
          <Text style={[styles.bigScoreValue, { color: getScoreColor(score) }]}>{score || '--'}</Text>
          <Text style={[styles.bigScoreGrade, { color: getScoreColor(score) }]}>
            {score ? getScoreGrade(score) : ''}
          </Text>
        </View>
        <Text style={styles.siteName}>{site.name}</Text>
        <Text style={styles.siteUrl}>{site.url}</Text>

        <TouchableOpacity
          style={[styles.scanButton, scanning && { opacity: 0.6 }]}
          onPress={handleScan}
          disabled={scanning}
        >
          {scanning ? <ActivityIndicator color="#fff" /> : <Text style={styles.scanButtonText}>Run Scan</Text>}
        </TouchableOpacity>
      </View>

      {/* Score Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Score Breakdown</Text>
        {[
          { label: 'SSL/TLS', score: site.ssl_score },
          { label: 'Headers', score: site.headers_score },
          { label: 'Vulnerabilities', score: site.vuln_score },
          { label: 'Technology', score: site.tech_score },
        ].map(item => (
          <View key={item.label} style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>{item.label}</Text>
            <View style={styles.breakdownBar}>
              <View style={[styles.breakdownFill, {
                width: `${item.score || 0}%`,
                backgroundColor: getScoreColor(item.score || 0),
              }]} />
            </View>
            <Text style={[styles.breakdownValue, { color: getScoreColor(item.score || 0) }]}>
              {item.score ?? '--'}
            </Text>
          </View>
        ))}
      </View>

      {/* Recent Scans */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Scan History</Text>
        {scans.length === 0 ? (
          <Text style={styles.emptyText}>No scans yet</Text>
        ) : (
          scans.slice(0, 10).map((scan: any) => (
            <View key={scan.id} style={styles.scanRow}>
              <View style={[styles.scanDot, { backgroundColor: getScoreColor(scan.score || 0) }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.scanDate}>{new Date(scan.created_at).toLocaleString()}</Text>
                <Text style={styles.scanStatus}>{scan.status}</Text>
              </View>
              <Text style={[styles.scanScore, { color: getScoreColor(scan.score || 0) }]}>
                {scan.score || '--'}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  loadingContainer: { flex: 1, backgroundColor: Colors.backgroundDark, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: Colors.textMuted, fontSize: 16 },
  backLink: { color: Colors.primary, fontSize: 14, marginTop: 12 },
  backButton: { marginBottom: 16 },
  backButtonText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
  headerCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 16, borderWidth: 1,
    borderColor: Colors.border, padding: 24, alignItems: 'center', marginBottom: 20,
  },
  bigScore: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  bigScoreValue: { fontSize: 28, fontWeight: '700' },
  bigScoreGrade: { fontSize: 12, fontWeight: '600' },
  siteName: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  siteUrl: { fontSize: 14, color: Colors.textMuted, marginBottom: 16 },
  scanButton: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 32, paddingVertical: 14 },
  scanButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 14 },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  breakdownLabel: { width: 120, fontSize: 14, color: Colors.textSecondary },
  breakdownBar: { flex: 1, height: 8, backgroundColor: Colors.backgroundElevated, borderRadius: 4, overflow: 'hidden' },
  breakdownFill: { height: '100%', borderRadius: 4 },
  breakdownValue: { width: 32, textAlign: 'right', fontSize: 14, fontWeight: '700' },
  emptyText: { color: Colors.textMuted, fontSize: 14 },
  scanRow: {
    backgroundColor: Colors.backgroundCard, borderRadius: 10, borderWidth: 1,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 12, marginBottom: 8,
  },
  scanDot: { width: 8, height: 8, borderRadius: 4 },
  scanDate: { fontSize: 14, color: Colors.textPrimary },
  scanStatus: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  scanScore: { fontSize: 18, fontWeight: '700' },
});
