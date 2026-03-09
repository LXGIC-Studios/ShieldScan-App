import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Platform, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft, Scan, ShieldCheck, AlertTriangle, Clock,
  ChevronRight, Settings, BarChart3, Cpu, Bell,
} from 'lucide-react-native';
import {
  Colors, getScoreColor, getScoreGrade, getSeverityColor,
  formatDate, formatRelativeTime,
} from '../../../../constants/theme';
import { getSite, triggerScan, getScanHistory, getSiteAlerts } from '../../../../lib/api';

type TabKey = 'overview' | 'scans' | 'alerts' | 'tech' | 'settings';

export default function SiteDetailScreen() {
  const insets = useSafeAreaInsets();
  const { siteId } = useLocalSearchParams<{ siteId: string }>();
  const router = useRouter();
  const [site, setSite] = useState<Record<string, unknown> | null>(null);
  const [scans, setScans] = useState<Record<string, unknown>[]>([]);
  const [alerts, setAlerts] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    if (!siteId) return;
    try {
      setError(false);
      const [siteRes, scansRes, alertsRes] = await Promise.allSettled([
        getSite(siteId),
        getScanHistory(siteId, { limit: 10 }),
        getSiteAlerts(siteId, { limit: 10, sort: '-created_at' }),
      ]);
      if (siteRes.status === 'fulfilled') {
        const siteData = siteRes.value.data?.data || siteRes.value.data;
        setSite(siteData);
      }
      if (scansRes.status === 'fulfilled') {
        const d = scansRes.value.data;
        const scansList = d?.data || d?.scans || d || [];
        setScans(Array.isArray(scansList) ? scansList : []);
      }
      if (alertsRes.status === 'fulfilled') {
        const d = alertsRes.value.data;
        const alertsList = d?.data || d?.alerts || d || [];
        setAlerts(Array.isArray(alertsList) ? alertsList : []);
      }
    } catch {
      setError(true);
    }
    setLoading(false);
  }, [siteId]);

  React.useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleScan = async () => {
    if (!siteId) return;
    setScanning(true);
    try {
      await triggerScan(siteId);
      Alert.alert('SCAN INITIATED', 'Security analysis is running.');
    } catch {
      Alert.alert('ERROR', 'Failed to start scan');
    }
    setScanning(false);
  };

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error || !site) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <AlertTriangle size={32} color={Colors.destructive} />
        <Text style={styles.errorText}>SITE NOT FOUND</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>◄ GO BACK</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const score = (site.security_score as number) || 0;
  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'OVERVIEW', icon: <BarChart3 size={14} color={activeTab === 'overview' ? Colors.primary : Colors.muted} /> },
    { key: 'scans', label: 'SCANS', icon: <Scan size={14} color={activeTab === 'scans' ? Colors.primary : Colors.muted} /> },
    { key: 'alerts', label: 'ALERTS', icon: <Bell size={14} color={activeTab === 'alerts' ? Colors.primary : Colors.muted} /> },
    { key: 'tech', label: 'TECH', icon: <Cpu size={14} color={activeTab === 'tech' ? Colors.primary : Colors.muted} /> },
    { key: 'settings', label: 'CONFIG', icon: <Settings size={14} color={activeTab === 'settings' ? Colors.primary : Colors.muted} /> },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Back */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={16} color={Colors.primary} />
        <Text style={styles.backText}>SITES</Text>
      </TouchableOpacity>

      {/* Header Card */}
      <View style={[styles.headerCard, { borderColor: `${getScoreColor(score)}30` }]}>
        <View style={[styles.bigScore, {
          borderColor: getScoreColor(score),
          shadowColor: getScoreColor(score),
        }]}>
          <Text style={[styles.bigScoreValue, { color: getScoreColor(score) }]}>{score || '--'}</Text>
          <Text style={[styles.bigScoreGrade, { color: getScoreColor(score) }]}>
            {score ? getScoreGrade(score) : ''}
          </Text>
        </View>
        <Text style={styles.siteName}>{site.name as string}</Text>
        <View style={styles.urlRow}>
          <Text style={styles.siteUrl}>{site.url as string}</Text>
          {site.is_verified ? (
            <View style={styles.verifiedBadge}>
              <ShieldCheck size={12} color={Colors.primary} />
              <Text style={styles.verifiedText}>VERIFIED</Text>
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          style={[styles.scanButton, scanning && { opacity: 0.5 }]}
          onPress={handleScan}
          disabled={scanning}
          activeOpacity={0.7}
        >
          {scanning ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Scan size={18} color="#000" />
              <Text style={styles.scanBtnText}>INITIATE SCAN</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabRow}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => {
              setActiveTab(tab.key);
              if (tab.key === 'scans') router.push(`/(tabs)/sites/${siteId}/scans` as never);
              else if (tab.key === 'alerts') router.push(`/(tabs)/sites/${siteId}/alerts` as never);
              else if (tab.key === 'tech') router.push(`/(tabs)/sites/${siteId}/tech` as never);
              else if (tab.key === 'settings') router.push(`/(tabs)/sites/${siteId}/settings` as never);
            }}
          >
            {tab.icon as React.ReactElement}
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Overview Tab Content */}
      {activeTab === 'overview' && (
        <>
          {/* Score Breakdown */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>SCORE BREAKDOWN</Text>
            {[
              { label: 'SSL/TLS', key: 'ssl_score' },
              { label: 'HEADERS', key: 'headers_score' },
              { label: 'VULNERABILITIES', key: 'vuln_score' },
              { label: 'TECHNOLOGY', key: 'tech_score' },
            ].map(item => {
              const val = (site[item.key] as number) || 0;
              return (
                <View key={item.key} style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>{item.label}</Text>
                  <View style={styles.breakdownBar}>
                    <View style={[styles.breakdownFill, {
                      width: `${val}%`,
                      backgroundColor: getScoreColor(val),
                      shadowColor: getScoreColor(val),
                      shadowOpacity: 0.6,
                      shadowRadius: 4,
                    }]} />
                  </View>
                  <Text style={[styles.breakdownValue, { color: getScoreColor(val) }]}>
                    {val || '--'}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Quick Stats */}
          <View style={styles.quickStatsRow}>
            <View style={styles.quickStat}>
              <Text style={styles.quickStatValue}>{scans.length}</Text>
              <Text style={styles.quickStatLabel}>SCANS</Text>
            </View>
            <View style={styles.quickStat}>
              <Text style={[styles.quickStatValue, {
                color: alerts.length > 0 ? Colors.destructive : Colors.primary,
              }]}>{alerts.length}</Text>
              <Text style={styles.quickStatLabel}>ALERTS</Text>
            </View>
            <View style={styles.quickStat}>
              <Text style={styles.quickStatValue}>
                {site.last_scan_at ? formatDate(site.last_scan_at as string) : '--'}
              </Text>
              <Text style={styles.quickStatLabel}>LAST SCAN</Text>
            </View>
          </View>

          {/* Recent Scans Preview */}
          {scans.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>RECENT SCANS</Text>
                <TouchableOpacity onPress={() => router.push(`/(tabs)/sites/${siteId}/scans` as never)}>
                  <Text style={styles.seeAll}>VIEW ALL ►</Text>
                </TouchableOpacity>
              </View>
              {scans.slice(0, 3).map((scan: Record<string, unknown>) => (
                <View key={scan.id as string} style={styles.scanRow}>
                  <View style={[styles.scanDot, { backgroundColor: getScoreColor((scan.security_score as number) || 0) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.scanDate}>{formatDate(scan.created_at as string)}</Text>
                    <Text style={styles.scanStatus}>{(scan.status as string || '').toUpperCase()}</Text>
                  </View>
                  <Text style={[styles.scanScore, { color: getScoreColor((scan.security_score as number) || 0) }]}>
                    {(scan.security_score as number) || '--'}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Recent Alerts Preview */}
          {alerts.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>RECENT ALERTS</Text>
                <TouchableOpacity onPress={() => router.push(`/(tabs)/sites/${siteId}/alerts` as never)}>
                  <Text style={styles.seeAll}>VIEW ALL ►</Text>
                </TouchableOpacity>
              </View>
              {alerts.slice(0, 3).map((alert: Record<string, unknown>) => (
                <TouchableOpacity
                  key={alert.id as string}
                  style={styles.alertRow}
                  onPress={() => router.push(`/alert/${alert.id}` as never)}
                >
                  <View style={[styles.sevBar, { backgroundColor: getSeverityColor(alert.severity as string) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertTitle} numberOfLines={1}>{alert.title as string}</Text>
                    <Text style={styles.alertMeta}>{(alert.severity as string || '').toUpperCase()}</Text>
                  </View>
                  <ChevronRight size={14} color={Colors.muted} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const mono = Platform.OS === 'ios' ? 'Menlo' : 'monospace';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: Colors.destructive, fontSize: 14, fontWeight: '800', letterSpacing: 2, marginTop: 12 },
  backLink: { color: Colors.primary, fontSize: 12, fontWeight: '700', marginTop: 12, letterSpacing: 1 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  backText: { color: Colors.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1 },

  // Header card
  headerCard: {
    backgroundColor: Colors.background, borderRadius: 0, borderWidth: 2,
    padding: 24, alignItems: 'center', marginBottom: 16,
  },
  bigScore: {
    width: 100, height: 100, borderRadius: 50, borderWidth: 3,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 16,
  },
  bigScoreValue: { fontSize: 36, fontWeight: '900', fontFamily: mono },
  bigScoreGrade: { fontSize: 14, fontWeight: '800' },
  siteName: { fontSize: 22, fontWeight: '900', color: Colors.foreground, letterSpacing: 1 },
  urlRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  siteUrl: { fontSize: 12, color: Colors.muted, fontFamily: mono },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: `${Colors.primary}15`, borderRadius: 0,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  verifiedText: { fontSize: 9, color: Colors.primary, fontWeight: '800', letterSpacing: 1 },
  scanButton: {
    backgroundColor: Colors.primary, borderRadius: 0, flexDirection: 'row',
    alignItems: 'center', gap: 8, paddingHorizontal: 28, paddingVertical: 14, marginTop: 16,
  },
  scanBtnText: { color: '#000', fontSize: 14, fontWeight: '900', letterSpacing: 2 },

  // Tabs
  tabRow: { flexDirection: 'row', marginBottom: 20 },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, marginRight: 6,
    borderWidth: 2, borderColor: Colors.border, borderRadius: 0,
    backgroundColor: Colors.background,
  },
  tabActive: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}10` },
  tabText: { fontSize: 10, fontWeight: '800', color: Colors.muted, letterSpacing: 1 },
  tabTextActive: { color: Colors.primary },

  // Section
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: Colors.muted, letterSpacing: 2, marginBottom: 12 },
  seeAll: { fontSize: 11, color: Colors.primary, fontWeight: '700', letterSpacing: 1 },

  // Breakdown
  breakdownRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  breakdownLabel: { width: 110, fontSize: 10, color: Colors.foreground, letterSpacing: 1, fontWeight: '700' },
  breakdownBar: { flex: 1, height: 8, backgroundColor: Colors.muted, borderRadius: 4, overflow: 'hidden' },
  breakdownFill: { height: '100%', borderRadius: 4, shadowOffset: { width: 0, height: 0 } },
  breakdownValue: { width: 32, textAlign: 'right', fontSize: 14, fontWeight: '900', fontFamily: mono },

  // Quick stats
  quickStatsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  quickStat: {
    flex: 1, backgroundColor: Colors.background, borderRadius: 0,
    borderWidth: 2, borderColor: Colors.border, padding: 14, alignItems: 'center',
  },
  quickStatValue: { fontSize: 16, fontWeight: '900', color: Colors.foreground, fontFamily: mono },
  quickStatLabel: { fontSize: 9, color: Colors.muted, fontWeight: '700', letterSpacing: 1, marginTop: 4 },

  // Scan rows
  scanRow: {
    backgroundColor: Colors.background, borderRadius: 0, borderWidth: 2,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 12, marginBottom: 8,
  },
  scanDot: { width: 8, height: 8, borderRadius: 4 },
  scanDate: { fontSize: 12, color: Colors.foreground, fontWeight: '600' },
  scanStatus: { fontSize: 10, color: Colors.muted, fontWeight: '700', letterSpacing: 1, marginTop: 2 },
  scanScore: { fontSize: 18, fontWeight: '900', fontFamily: mono },

  // Alert rows
  alertRow: {
    backgroundColor: Colors.background, borderRadius: 0, borderWidth: 2,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 12, marginBottom: 8,
  },
  sevBar: { width: 4, height: 32, borderRadius: 2 },
  alertTitle: { fontSize: 13, fontWeight: '700', color: Colors.foreground },
  alertMeta: { fontSize: 10, color: Colors.muted, fontWeight: '700', letterSpacing: 1, marginTop: 2 },
});
