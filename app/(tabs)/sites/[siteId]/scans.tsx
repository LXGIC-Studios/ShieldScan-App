import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, AlertTriangle, Clock, Scan } from 'lucide-react-native';
import { Colors, getScoreColor, getStatusColor, formatDate } from '../../../../constants/theme';
import { getScanHistory } from '../../../../lib/api';

interface ScanItem {
  id: string;
  status: string;
  security_score: number;
  vulnerabilities_found: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  duration_ms: number;
  created_at: string;
  completed_at: string;
}

export default function SiteScansScreen() {
  const insets = useSafeAreaInsets();
  const { siteId } = useLocalSearchParams<{ siteId: string }>();
  const router = useRouter();
  const [scans, setScans] = useState<ScanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchScans = useCallback(async () => {
    if (!siteId) return;
    try {
      setError(false);
      const res = await getScanHistory(siteId, { limit: 50 });
      const d = res.data;
      setScans(d?.data || d?.scans || d || []);
    } catch { setError(true); }
    setLoading(false);
  }, [siteId]);

  React.useEffect(() => { fetchScans(); }, [fetchScans]);

  const onRefresh = async () => { setRefreshing(true); await fetchScans(); setRefreshing(false); };

  const formatDuration = (ms: number) => {
    if (!ms) return '--';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.electricBlue} />}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={16} color={Colors.electricBlue} />
        <Text style={styles.backText}>SITE DETAIL</Text>
      </TouchableOpacity>

      <Text style={styles.title}>SCAN HISTORY</Text>

      {loading ? (
        <ActivityIndicator color={Colors.electricBlue} size="large" style={{ marginTop: 60 }} />
      ) : error ? (
        <View style={styles.emptyCard}>
          <AlertTriangle size={32} color={Colors.danger} />
          <Text style={styles.emptyTitle}>LOAD FAILED</Text>
        </View>
      ) : scans.length === 0 ? (
        <View style={styles.emptyCard}>
          <Scan size={32} color={Colors.textDisabled} />
          <Text style={styles.emptyTitle}>NO SCANS YET</Text>
          <Text style={styles.emptySubtitle}>Initiate your first scan from the site detail page</Text>
        </View>
      ) : (
        scans.map((scan, i) => {
          const prevScore = i < scans.length - 1 ? scans[i + 1].security_score : null;
          const scoreChange = prevScore !== null && scan.security_score
            ? scan.security_score - prevScore : null;
          return (
            <View key={scan.id} style={styles.scanCard}>
              <View style={styles.scanHeader}>
                <View style={[styles.statusBadge, {
                  backgroundColor: `${getStatusColor(scan.status)}15`,
                  borderColor: `${getStatusColor(scan.status)}40`,
                }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(scan.status) }]}>
                    {scan.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.scanDate}>{formatDate(scan.created_at)}</Text>
              </View>

              <View style={styles.scanBody}>
                <View style={styles.scoreSection}>
                  <Text style={[styles.scanScore, { color: getScoreColor(scan.security_score || 0) }]}>
                    {scan.security_score || '--'}
                  </Text>
                  {scoreChange !== null && scoreChange !== 0 && (
                    <Text style={[styles.scoreChange, {
                      color: scoreChange > 0 ? Colors.acidGreen : Colors.danger,
                    }]}>
                      {scoreChange > 0 ? '▲' : '▼'} {Math.abs(scoreChange)}
                    </Text>
                  )}
                </View>

                <View style={styles.scanStats}>
                  <View style={styles.scanStatRow}>
                    <Text style={styles.scanStatLabel}>VULNS</Text>
                    <Text style={styles.scanStatValue}>{scan.vulnerabilities_found || 0}</Text>
                  </View>
                  <View style={styles.scanStatRow}>
                    <Text style={styles.scanStatLabel}>DURATION</Text>
                    <Text style={styles.scanStatValue}>{formatDuration(scan.duration_ms)}</Text>
                  </View>
                </View>

                {(scan.critical_count > 0 || scan.high_count > 0 || scan.medium_count > 0 || scan.low_count > 0) && (
                  <View style={styles.sevRow}>
                    {scan.critical_count > 0 && (
                      <View style={[styles.sevPill, { borderColor: `${Colors.severityCritical}40` }]}>
                        <Text style={[styles.sevPillText, { color: Colors.severityCritical }]}>C:{scan.critical_count}</Text>
                      </View>
                    )}
                    {scan.high_count > 0 && (
                      <View style={[styles.sevPill, { borderColor: `${Colors.severityHigh}40` }]}>
                        <Text style={[styles.sevPillText, { color: Colors.severityHigh }]}>H:{scan.high_count}</Text>
                      </View>
                    )}
                    {scan.medium_count > 0 && (
                      <View style={[styles.sevPill, { borderColor: `${Colors.severityMedium}40` }]}>
                        <Text style={[styles.sevPillText, { color: Colors.severityMedium }]}>M:{scan.medium_count}</Text>
                      </View>
                    )}
                    {scan.low_count > 0 && (
                      <View style={[styles.sevPill, { borderColor: `${Colors.severityLow}40` }]}>
                        <Text style={[styles.sevPillText, { color: Colors.severityLow }]}>L:{scan.low_count}</Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const mono = Platform.OS === 'ios' ? 'Menlo' : 'monospace';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  backText: { color: Colors.electricBlue, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 2, marginBottom: 20 },

  scanCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 16, marginBottom: 10,
  },
  scanHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statusBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  scanDate: { fontSize: 10, color: Colors.textDisabled },
  scanBody: { gap: 10 },
  scoreSection: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  scanScore: { fontSize: 32, fontWeight: '900', fontFamily: mono },
  scoreChange: { fontSize: 14, fontWeight: '800' },
  scanStats: { flexDirection: 'row', gap: 20 },
  scanStatRow: {},
  scanStatLabel: { fontSize: 9, color: Colors.textMuted, fontWeight: '700', letterSpacing: 1 },
  scanStatValue: { fontSize: 14, color: Colors.textPrimary, fontWeight: '700', fontFamily: mono, marginTop: 2 },
  sevRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  sevPill: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  sevPillText: { fontSize: 10, fontWeight: '900', fontFamily: mono },

  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: Colors.textPrimary, marginTop: 12, letterSpacing: 2 },
  emptySubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
});
