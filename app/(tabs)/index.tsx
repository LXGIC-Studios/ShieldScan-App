import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Globe, AlertTriangle, ShieldCheck, Clock } from 'lucide-react-native';
import { Colors, getScoreColor, getSeverityColor, getSeverityBg } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { getSites, getAlerts } from '../../lib/api';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [sites, setSites] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [sitesRes, alertsRes] = await Promise.all([getSites(), getAlerts({ status: 'active' })]);
      setSites(sitesRes.data?.sites || sitesRes.data || []);
      setAlerts((alertsRes.data?.alerts || alertsRes.data || []).slice(0, 10));
    } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  const avgScore = sites.length > 0
    ? Math.round(sites.reduce((sum: number, s: any) => sum + (s.security_score || 0), 0) / sites.length) : 0;
  const critCount = alerts.filter((a: any) => a.severity === 'critical').length;
  const highCount = alerts.filter((a: any) => a.severity === 'high').length;
  const medCount = alerts.filter((a: any) => a.severity === 'medium').length;
  const lowCount = alerts.filter((a: any) => a.severity === 'low').length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 20 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>Security posture overview</Text>
        </View>
        <TouchableOpacity style={styles.addSiteBtn} onPress={() => router.push('/(tabs)/sites')}>
          <Text style={styles.addSiteBtnText}>+ Add Site</Text>
        </TouchableOpacity>
      </View>

      {/* Stat Cards - color blocked with left border */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { borderLeftWidth: 3, borderLeftColor: '#3399ff' }]}>
          <View style={styles.statTop}>
            <Text style={styles.statLabel}>TOTAL SITES</Text>
            <Globe size={18} color="#3399ff" />
          </View>
          <Text style={[styles.statValue, { fontFamily: 'Menlo' }]}>{sites.length}</Text>
          <Text style={styles.statSub}>{sites.filter((s: any) => s.is_verified).length} verified</Text>
        </View>

        <View style={[styles.statCard, { borderLeftWidth: 3, borderLeftColor: critCount > 0 ? '#ff3355' : '#ff8800' }]}>
          <View style={styles.statTop}>
            <Text style={styles.statLabel}>ACTIVE ALERTS</Text>
            <AlertTriangle size={18} color="#ff8800" />
          </View>
          <Text style={[styles.statValue, { fontFamily: 'Menlo', color: alerts.length > 0 ? '#ff3355' : Colors.foreground }]}>{alerts.length}</Text>
          <Text style={styles.statSub}>{critCount} critical, {highCount} high</Text>
        </View>

        <View style={[styles.statCard, { borderLeftWidth: 3, borderLeftColor: Colors.primary }]}>
          <View style={styles.statTop}>
            <Text style={styles.statLabel}>AVG SCORE</Text>
            <ShieldCheck size={18} color={Colors.primary} />
          </View>
          <Text style={[styles.statValue, { fontFamily: 'Menlo', color: avgScore > 0 ? getScoreColor(avgScore) : Colors.mutedForeground }]}>
            {avgScore > 0 ? `${avgScore}` : '--'}<Text style={styles.statSuffix}>/100</Text>
          </Text>
          <Text style={styles.statSub}>Across all sites</Text>
        </View>

        <View style={[styles.statCard, { borderLeftWidth: 3, borderLeftColor: '#aa55ff' }]}>
          <View style={styles.statTop}>
            <Text style={styles.statLabel}>NEXT SCAN</Text>
            <Clock size={18} color="#aa55ff" />
          </View>
          <Text style={[styles.statValue, { fontFamily: 'Menlo' }]}>--</Text>
          <Text style={styles.statSub}>No scans scheduled</Text>
        </View>
      </View>

      {/* Severity Breakdown - color blocked chips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ALERT BREAKDOWN</Text>
        <View style={styles.sevRow}>
          {[
            { label: 'CRITICAL', count: critCount, color: Colors.severityCritical, bg: Colors.severityCriticalBg },
            { label: 'HIGH', count: highCount, color: Colors.severityHigh, bg: Colors.severityHighBg },
            { label: 'MEDIUM', count: medCount, color: Colors.severityMedium, bg: Colors.severityMediumBg },
            { label: 'LOW', count: lowCount, color: Colors.severityLow, bg: Colors.severityLowBg },
          ].map(s => (
            <View key={s.label} style={[styles.sevChip, { backgroundColor: s.bg, borderColor: `${s.color}33`, borderTopWidth: 3, borderTopColor: s.color }]}>
              <Text style={[styles.sevCount, { color: s.color, fontFamily: 'Menlo' }]}>{s.count}</Text>
              <Text style={[styles.sevLabel, { color: s.color }]}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Vulnerability Trend placeholder */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>VULNERABILITY TREND</Text>
        <View style={styles.chartPlaceholder}>
          <View style={styles.chartBar}>
            {[40, 65, 30, 80, 55, 70, 45].map((h, i) => (
              <View key={i} style={[styles.bar, { height: h, backgroundColor: i === 3 ? Colors.severityCritical : i === 5 ? Colors.severityHigh : `${Colors.primary}60` }]} />
            ))}
          </View>
          <Text style={styles.chartLabel}>Last 7 days</Text>
        </View>
      </View>

      {/* Sites */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>MONITORED SITES</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/sites')}>
            <Text style={styles.viewAll}>View all &#9654;</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 24 }} />
        ) : sites.length === 0 ? (
          <View style={styles.emptyCard}>
            <Globe size={40} color={Colors.mutedForeground} />
            <Text style={styles.emptyTitle}>No sites monitored</Text>
            <Text style={styles.emptySubtitle}>Add your first website to begin scanning</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/(tabs)/sites')}>
              <Text style={styles.emptyBtnText}>+ Add Your First Site</Text>
            </TouchableOpacity>
          </View>
        ) : (
          sites.slice(0, 5).map((site: any) => {
            const sc = site.security_score || 0;
            const sColor = getScoreColor(sc);
            return (
              <TouchableOpacity key={site.id} style={styles.siteRow} onPress={() => router.push(`/(tabs)/sites/${site.id}` as any)} activeOpacity={0.7}>
                <View style={[styles.scoreCircle, { backgroundColor: `${sColor}15`, borderColor: `${sColor}50` }]}>
                  <Text style={[styles.scoreNum, { color: sColor, fontFamily: 'Menlo' }]}>{sc || '?'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.siteName}>{site.name}</Text>
                  <Text style={styles.siteUrl}>{site.url}</Text>
                </View>
                {(site.active_alert_count || 0) > 0 && (
                  <View style={styles.alertBadge}>
                    <Text style={styles.alertBadgeText}>{site.active_alert_count}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Recent Alerts */}
      {alerts.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>RECENT ALERTS</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/alerts')}>
              <Text style={styles.viewAll}>View all &#9654;</Text>
            </TouchableOpacity>
          </View>
          {alerts.slice(0, 5).map((alert: any) => {
            const sevColor = getSeverityColor(alert.severity);
            return (
              <View key={alert.id} style={[styles.alertRow, { borderLeftWidth: 3, borderLeftColor: sevColor }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
                  <Text style={styles.alertMeta}>{alert.site_name}</Text>
                </View>
                <View style={[styles.sevBadge, { backgroundColor: getSeverityBg(alert.severity), borderColor: `${sevColor}33` }]}>
                  <Text style={[styles.sevBadgeText, { color: sevColor }]}>{alert.severity?.toUpperCase()}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontSize: 24, fontWeight: '900', color: '#ffffff' },
  subtitle: { fontSize: 14, color: '#505050', marginTop: 4 },
  addSiteBtn: { backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 10 },
  addSiteBtnText: { color: Colors.primaryForeground, fontSize: 13, fontWeight: '700' },

  // Stats - 2 column grid, color-blocked left border
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  statCard: {
    width: '48%', flexGrow: 1, backgroundColor: Colors.card, borderWidth: 2,
    borderColor: Colors.border, padding: 16,
  },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#505050', letterSpacing: 1.5, textTransform: 'uppercase' },
  statValue: { fontSize: 32, fontWeight: '900', color: '#ffffff' },
  statSuffix: { fontSize: 14, color: '#404040' },
  statSub: { fontSize: 11, color: '#404040', marginTop: 4 },

  // Sections
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: '#606060', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 },
  viewAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },

  // Severity chips - color blocked top border
  sevRow: { flexDirection: 'row', gap: 6 },
  sevChip: { flex: 1, borderWidth: 2, padding: 12, alignItems: 'center' },
  sevCount: { fontSize: 22, fontWeight: '900' },
  sevLabel: { fontSize: 8, fontWeight: '700', marginTop: 2, letterSpacing: 1 },

  // Chart placeholder
  chartPlaceholder: { backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border, padding: 20 },
  chartBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 80, justifyContent: 'space-around' },
  bar: { flex: 1, minWidth: 20 },
  chartLabel: { fontSize: 10, color: '#404040', marginTop: 12, textAlign: 'center', letterSpacing: 1 },

  // Empty state
  emptyCard: { backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border, padding: 40, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.foreground, marginTop: 16, marginBottom: 4 },
  emptySubtitle: { fontSize: 13, color: Colors.mutedForeground, textAlign: 'center', marginBottom: 20 },
  emptyBtn: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12 },
  emptyBtnText: { color: Colors.primaryForeground, fontWeight: '700', fontSize: 14 },

  // Site rows
  siteRow: {
    backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border,
    padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6,
  },
  scoreCircle: { width: 44, height: 44, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  scoreNum: { fontSize: 15, fontWeight: '900' },
  siteName: { fontSize: 14, fontWeight: '600', color: Colors.foreground },
  siteUrl: { fontSize: 11, color: Colors.mutedForeground, marginTop: 2 },
  alertBadge: { backgroundColor: Colors.severityCriticalBg, borderWidth: 2, borderColor: 'rgba(255,0,60,0.2)', paddingHorizontal: 8, paddingVertical: 4 },
  alertBadgeText: { color: Colors.destructive, fontSize: 11, fontWeight: '700' },

  // Alert rows - color blocked left border
  alertRow: {
    backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border,
    padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6,
  },
  alertTitle: { fontSize: 14, fontWeight: '600', color: Colors.foreground },
  alertMeta: { fontSize: 11, color: Colors.mutedForeground, marginTop: 2 },
  sevBadge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3 },
  sevBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
});
