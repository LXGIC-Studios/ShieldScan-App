import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Globe, Bell, Shield, Clock, Scan, ChevronRight, AlertTriangle,
} from 'lucide-react-native';
import {
  Colors, getScoreColor, getScoreGrade, getSeverityColor,
  formatRelativeTime,
} from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { getDashboardStats, getSites, getAlerts } from '../../lib/api';

interface DashboardStats {
  total_sites: number;
  active_alerts: number;
  total_vulnerabilities: number;
  open_vulnerabilities: number;
  average_security_score: number | null;
  avg_security_score: number | null;
  next_scan_at: string | null;
  next_scan_site: string | null;
  alerts_critical: number;
  alerts_high: number;
  alerts_medium: number;
  alerts_low: number;
  scans_this_month: number;
}

interface SiteData {
  id: string;
  name: string;
  url: string;
  security_score: number;
  last_scan_at: string;
  status: string;
  active_alert_count: number;
}

interface AlertData {
  id: string;
  title: string;
  severity: string;
  site_name: string;
  created_at: string;
  status: string;
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sites, setSites] = useState<SiteData[]>([]);
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError(false);
      const [statsRes, sitesRes, alertsRes] = await Promise.allSettled([
        getDashboardStats(),
        getSites({ limit: 5 }),
        getAlerts({ status: 'new', limit: 5, sort: '-created_at' }),
      ]);
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data?.data || statsRes.value.data);
      }
      if (sitesRes.status === 'fulfilled') {
        const d = sitesRes.value.data;
        setSites((d?.data || d?.sites || d || []).slice(0, 5));
      }
      if (alertsRes.status === 'fulfilled') {
        const d = alertsRes.value.data;
        setAlerts((d?.data || d?.alerts || d || []).slice(0, 5));
      }
    } catch {
      setError(true);
    }
    setLoading(false);
  }, []);

  React.useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const avgScore = stats?.average_security_score ?? stats?.avg_security_score ?? 0;
  const totalSites = stats?.total_sites ?? sites.length;
  const activeAlerts = stats?.active_alerts ?? alerts.length;
  const totalVulns = stats?.total_vulnerabilities ?? stats?.open_vulnerabilities ?? 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 100,
        paddingHorizontal: 16,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.electricBlue} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>SYSTEM ONLINE</Text>
        <Text style={styles.title}>DASHBOARD</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={Colors.electricBlue} size="large" style={{ marginTop: 60 }} />
      ) : error ? (
        <View style={styles.errorCard}>
          <AlertTriangle size={32} color={Colors.danger} />
          <Text style={styles.errorTitle}>CONNECTION FAILED</Text>
          <Text style={styles.errorSubtitle}>Unable to reach the server</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryText}>RETRY</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <StatCard
              icon={<Globe size={20} color={Colors.electricBlue} />}
              label="TOTAL SITES"
              value={String(totalSites)}
              accent={Colors.electricBlue}
            />
            <StatCard
              icon={<Bell size={20} color={activeAlerts > 0 ? Colors.danger : Colors.acidGreen} />}
              label="ACTIVE ALERTS"
              value={String(activeAlerts)}
              accent={activeAlerts > 0 ? Colors.danger : Colors.acidGreen}
            />
            <StatCard
              icon={<Shield size={20} color={getScoreColor(avgScore)} />}
              label="AVG SCORE"
              value={avgScore > 0 ? `${Math.round(avgScore)}` : '--'}
              accent={getScoreColor(avgScore)}
            />
            <StatCard
              icon={<Clock size={20} color={Colors.warningAmber} />}
              label="SCANS"
              value={String(stats?.scans_this_month ?? 0)}
              accent={Colors.warningAmber}
            />
          </View>

          {/* Severity Breakdown */}
          {(stats?.alerts_critical || stats?.alerts_high || stats?.alerts_medium || stats?.alerts_low) ? (
            <View style={styles.severitySection}>
              <Text style={styles.sectionLabel}>SEVERITY BREAKDOWN</Text>
              <View style={styles.severityRow}>
                <SeverityPill label="CRIT" count={stats?.alerts_critical ?? 0} color={Colors.severityCritical} />
                <SeverityPill label="HIGH" count={stats?.alerts_high ?? 0} color={Colors.severityHigh} />
                <SeverityPill label="MED" count={stats?.alerts_medium ?? 0} color={Colors.severityMedium} />
                <SeverityPill label="LOW" count={stats?.alerts_low ?? 0} color={Colors.severityLow} />
              </View>
            </View>
          ) : null}

          {/* Next Scan */}
          {stats?.next_scan_at && (
            <View style={styles.nextScanCard}>
              <Clock size={16} color={Colors.warningAmber} />
              <Text style={styles.nextScanText}>
                NEXT SCAN: {formatRelativeTime(stats.next_scan_at)}
                {stats.next_scan_site ? ` - ${stats.next_scan_site}` : ''}
              </Text>
            </View>
          )}

          {/* Scan Button */}
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => router.push('/(tabs)/sites')}
            activeOpacity={0.7}
          >
            <Scan size={24} color="#000" />
            <View style={{ flex: 1 }}>
              <Text style={styles.scanButtonTitle}>INITIATE SCAN</Text>
              <Text style={styles.scanButtonSub}>Analyze your sites for vulnerabilities</Text>
            </View>
            <ChevronRight size={20} color="#000" />
          </TouchableOpacity>

          {/* Sites */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>MONITORED SITES</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/sites')}>
                <Text style={styles.seeAll}>VIEW ALL ►</Text>
              </TouchableOpacity>
            </View>

            {sites.length === 0 ? (
              <View style={styles.emptyCard}>
                <Globe size={32} color={Colors.textDisabled} />
                <Text style={styles.emptyTitle}>NO SITES DETECTED</Text>
                <Text style={styles.emptySubtitle}>Add your first website to begin monitoring</Text>
              </View>
            ) : (
              sites.map(site => (
                <TouchableOpacity
                  key={site.id}
                  style={styles.siteCard}
                  onPress={() => router.push(`/(tabs)/sites/${site.id}` as never)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.siteScoreCircle, {
                    borderColor: getScoreColor(site.security_score || 0),
                    shadowColor: getScoreColor(site.security_score || 0),
                  }]}>
                    <Text style={[styles.siteScoreText, { color: getScoreColor(site.security_score || 0) }]}>
                      {site.security_score || '--'}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.siteName}>{site.name}</Text>
                    <Text style={styles.siteUrl} numberOfLines={1}>{site.url}</Text>
                  </View>
                  {(site.active_alert_count || 0) > 0 && (
                    <View style={styles.alertBadge}>
                      <Text style={styles.alertBadgeText}>{site.active_alert_count}</Text>
                    </View>
                  )}
                  <ChevronRight size={16} color={Colors.textDisabled} />
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Recent Alerts */}
          {alerts.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>RECENT ALERTS</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/alerts')}>
                  <Text style={styles.seeAll}>VIEW ALL ►</Text>
                </TouchableOpacity>
              </View>
              {alerts.map(alert => (
                <TouchableOpacity
                  key={alert.id}
                  style={styles.alertCard}
                  onPress={() => router.push(`/alert/${alert.id}` as never)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.severityBar, { backgroundColor: getSeverityColor(alert.severity) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
                    <Text style={styles.alertMeta}>
                      {alert.severity.toUpperCase()} ● {alert.site_name || 'Unknown'}
                    </Text>
                  </View>
                  <Text style={[styles.alertSeverityBadge, {
                    color: getSeverityColor(alert.severity),
                    borderColor: `${getSeverityColor(alert.severity)}40`,
                  }]}>
                    {alert.severity.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

function StatCard({ icon, label, value, accent }: {
  icon: React.ReactNode; label: string; value: string; accent: string;
}) {
  return (
    <View style={[styles.statCard, { borderColor: `${accent}30` }]}>
      <View style={[styles.statIconWrap, { backgroundColor: `${accent}15` }]}>
        {icon}
      </View>
      <Text style={[styles.statValue, { color: accent, textShadowColor: `${accent}60`, textShadowRadius: 8 }]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SeverityPill({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <View style={[styles.severityPill, { borderColor: `${color}40`, backgroundColor: `${color}10` }]}>
      <View style={[styles.severityDot, { backgroundColor: color }]} />
      <Text style={[styles.severityCount, { color }]}>{count}</Text>
      <Text style={styles.severityPillLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  header: { marginBottom: 20 },
  greeting: {
    fontSize: 11, color: Colors.acidGreen, letterSpacing: 3,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  title: {
    fontSize: 32, fontWeight: '900', color: Colors.textPrimary, marginTop: 4,
    letterSpacing: 2,
  },

  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  statCard: {
    width: '48%' as unknown as number,
    flexGrow: 1,
    flexBasis: '47%',
    backgroundColor: Colors.backgroundCard,
    borderRadius: 12,
    borderWidth: 2,
    padding: 16,
  },
  statIconWrap: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontSize: 28, fontWeight: '900', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  statLabel: { fontSize: 10, color: Colors.textMuted, letterSpacing: 2, marginTop: 4, fontWeight: '700' },

  // Severity breakdown
  severitySection: { marginBottom: 16 },
  severityRow: { flexDirection: 'row', gap: 8 },
  severityPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 10,
  },
  severityDot: { width: 8, height: 8, borderRadius: 4 },
  severityCount: { fontSize: 16, fontWeight: '900', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  severityPillLabel: { fontSize: 9, color: Colors.textMuted, letterSpacing: 1, fontWeight: '700' },

  // Next scan
  nextScanCard: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: `${Colors.warningAmber}10`, borderWidth: 1,
    borderColor: `${Colors.warningAmber}30`, borderRadius: 8,
    padding: 12, marginBottom: 16,
  },
  nextScanText: {
    fontSize: 11, color: Colors.warningAmber, fontWeight: '700',
    letterSpacing: 1, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },

  // Scan button
  scanButton: {
    backgroundColor: Colors.acidGreen, borderRadius: 12,
    padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14,
    marginBottom: 24,
  },
  scanButtonTitle: { fontSize: 16, fontWeight: '900', color: '#000', letterSpacing: 2 },
  scanButtonSub: { fontSize: 12, color: '#000000AA', marginTop: 2, fontWeight: '600' },

  // Sections
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: Colors.textMuted, letterSpacing: 2 },
  seeAll: { fontSize: 11, color: Colors.electricBlue, fontWeight: '700', letterSpacing: 1 },

  // Empty
  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 40, alignItems: 'center',
  },
  emptyTitle: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary, marginTop: 12, letterSpacing: 2 },
  emptySubtitle: { fontSize: 12, color: Colors.textMuted, textAlign: 'center', marginTop: 4 },

  // Site cards
  siteCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 12, marginBottom: 8,
  },
  siteScoreCircle: {
    width: 48, height: 48, borderRadius: 24, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 8,
  },
  siteScoreText: { fontSize: 16, fontWeight: '900', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  siteName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  siteUrl: { fontSize: 11, color: Colors.textMuted, marginTop: 2, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  alertBadge: {
    backgroundColor: Colors.danger, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 3, minWidth: 22, alignItems: 'center',
  },
  alertBadgeText: { color: '#fff', fontSize: 11, fontWeight: '900' },

  // Alert cards
  alertCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 12, marginBottom: 8,
  },
  severityBar: { width: 4, height: 36, borderRadius: 2 },
  alertTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  alertMeta: { fontSize: 10, color: Colors.textMuted, marginTop: 2, letterSpacing: 1 },
  alertSeverityBadge: {
    fontSize: 9, fontWeight: '900', letterSpacing: 1,
    borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
  },

  // Error
  errorCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: `${Colors.danger}40`, padding: 40, alignItems: 'center', marginTop: 40,
  },
  errorTitle: { fontSize: 16, fontWeight: '900', color: Colors.danger, marginTop: 12, letterSpacing: 2 },
  errorSubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  retryBtn: {
    marginTop: 16, borderWidth: 2, borderColor: Colors.danger, borderRadius: 8,
    paddingHorizontal: 24, paddingVertical: 10,
  },
  retryText: { color: Colors.danger, fontWeight: '800', letterSpacing: 2, fontSize: 12 },
});

import { Platform } from 'react-native';
