import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Cpu, AlertTriangle, ShieldAlert } from 'lucide-react-native';
import { Colors } from '../../../../constants/theme';
import { getSiteTech } from '../../../../lib/api';

interface TechItem {
  id: string;
  name: string;
  category: string;
  version: string;
  latest_version: string;
  is_outdated: boolean;
  cve_count: number;
  confidence: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  framework: Colors.electricBlue,
  cms: Colors.hotPink,
  language: Colors.acidGreen,
  server: Colors.warningAmber,
  cdn: '#9B59B6',
  analytics: '#95A5A6',
  javascript_library: Colors.electricBlue,
  css_framework: Colors.hotPink,
  database: Colors.warningAmber,
  hosting: '#95A5A6',
  security: Colors.acidGreen,
  other: Colors.textMuted,
};

export default function SiteTechScreen() {
  const insets = useSafeAreaInsets();
  const { siteId } = useLocalSearchParams<{ siteId: string }>();
  const router = useRouter();
  const [tech, setTech] = useState<TechItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchTech = useCallback(async () => {
    if (!siteId) return;
    try {
      setError(false);
      const res = await getSiteTech(siteId);
      const d = res.data;
      setTech(d?.data || d?.tech_stack || d || []);
    } catch { setError(true); }
    setLoading(false);
  }, [siteId]);

  React.useEffect(() => { fetchTech(); }, [fetchTech]);
  const onRefresh = async () => { setRefreshing(true); await fetchTech(); setRefreshing(false); };

  const categories = [...new Set(tech.map(t => t.category))];
  const totalCves = tech.reduce((sum, t) => sum + (t.cve_count || 0), 0);
  const outdatedCount = tech.filter(t => t.is_outdated).length;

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

      <Text style={styles.title}>TECH STACK</Text>

      {loading ? (
        <ActivityIndicator color={Colors.electricBlue} size="large" style={{ marginTop: 60 }} />
      ) : error ? (
        <View style={styles.emptyCard}>
          <AlertTriangle size={32} color={Colors.danger} />
          <Text style={styles.emptyTitle}>LOAD FAILED</Text>
        </View>
      ) : tech.length === 0 ? (
        <View style={styles.emptyCard}>
          <Cpu size={32} color={Colors.textDisabled} />
          <Text style={styles.emptyTitle}>NO TECH DETECTED</Text>
          <Text style={styles.emptySubtitle}>Run a scan to detect the technology stack</Text>
        </View>
      ) : (
        <>
          {/* Summary stats */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{tech.length}</Text>
              <Text style={styles.statLabel}>TECHNOLOGIES</Text>
            </View>
            <View style={[styles.statBox, totalCves > 0 && { borderColor: `${Colors.danger}40` }]}>
              <Text style={[styles.statValue, totalCves > 0 && { color: Colors.danger }]}>{totalCves}</Text>
              <Text style={styles.statLabel}>KNOWN CVES</Text>
            </View>
            <View style={[styles.statBox, outdatedCount > 0 && { borderColor: `${Colors.warningAmber}40` }]}>
              <Text style={[styles.statValue, outdatedCount > 0 && { color: Colors.warningAmber }]}>{outdatedCount}</Text>
              <Text style={styles.statLabel}>OUTDATED</Text>
            </View>
          </View>

          {/* By category */}
          {categories.map(cat => {
            const items = tech.filter(t => t.category === cat);
            const catColor = CATEGORY_COLORS[cat] || Colors.textMuted;
            return (
              <View key={cat} style={styles.categorySection}>
                <View style={styles.catHeader}>
                  <View style={[styles.catDot, { backgroundColor: catColor }]} />
                  <Text style={styles.catTitle}>{cat.replace(/_/g, ' ').toUpperCase()}</Text>
                  <Text style={styles.catCount}>{items.length}</Text>
                </View>
                {items.map(item => (
                  <View key={item.id} style={[styles.techCard, item.is_outdated && { borderColor: `${Colors.warningAmber}40` }]}>
                    <View style={styles.techTop}>
                      <Text style={styles.techName}>{item.name}</Text>
                      {item.is_outdated && (
                        <View style={styles.outdatedBadge}>
                          <Text style={styles.outdatedText}>OUTDATED</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.techMeta}>
                      {item.version && (
                        <Text style={styles.techVersion}>v{item.version}</Text>
                      )}
                      {item.latest_version && item.is_outdated && (
                        <Text style={styles.techLatest}>latest: v{item.latest_version}</Text>
                      )}
                      {item.cve_count > 0 && (
                        <View style={styles.cveBadge}>
                          <ShieldAlert size={10} color={Colors.danger} />
                          <Text style={styles.cveText}>{item.cve_count} CVE{item.cve_count > 1 ? 's' : ''}</Text>
                        </View>
                      )}
                    </View>
                    {item.confidence && (
                      <View style={styles.confidenceRow}>
                        <View style={styles.confidenceBar}>
                          <View style={[styles.confidenceFill, { width: `${item.confidence}%` }]} />
                        </View>
                        <Text style={styles.confidenceText}>{item.confidence}%</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            );
          })}
        </>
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

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statBox: {
    flex: 1, backgroundColor: Colors.backgroundCard, borderRadius: 10,
    borderWidth: 2, borderColor: Colors.border, padding: 14, alignItems: 'center',
  },
  statValue: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary, fontFamily: mono },
  statLabel: { fontSize: 8, color: Colors.textMuted, fontWeight: '700', letterSpacing: 1, marginTop: 4 },

  categorySection: { marginBottom: 20 },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  catTitle: { fontSize: 11, fontWeight: '800', color: Colors.textMuted, letterSpacing: 2 },
  catCount: { fontSize: 10, color: Colors.textDisabled, fontFamily: mono },

  techCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 10, borderWidth: 2,
    borderColor: Colors.border, padding: 14, marginBottom: 8,
  },
  techTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  techName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  outdatedBadge: {
    backgroundColor: `${Colors.warningAmber}15`, borderWidth: 1,
    borderColor: `${Colors.warningAmber}40`, borderRadius: 4,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  outdatedText: { fontSize: 8, color: Colors.warningAmber, fontWeight: '900', letterSpacing: 0.5 },
  techMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  techVersion: { fontSize: 11, color: Colors.textMuted, fontFamily: mono },
  techLatest: { fontSize: 10, color: Colors.textDisabled },
  cveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: `${Colors.danger}10`, borderRadius: 4,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  cveText: { fontSize: 9, color: Colors.danger, fontWeight: '800' },
  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  confidenceBar: { flex: 1, height: 4, backgroundColor: Colors.backgroundElevated, borderRadius: 2, overflow: 'hidden' },
  confidenceFill: { height: '100%', backgroundColor: Colors.electricBlue, borderRadius: 2 },
  confidenceText: { fontSize: 10, color: Colors.textDisabled, fontFamily: mono },

  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: Colors.textPrimary, marginTop: 12, letterSpacing: 2 },
  emptySubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
});
