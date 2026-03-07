import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, getScoreColor, getScoreGrade, getSeverityColor, getSeverityBg } from '../../constants/theme';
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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 20 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Security posture overview</Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Sites</Text>
          <Text style={[styles.statValue, { color: Colors.primary }]}>{sites.length}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Active Alerts</Text>
          <Text style={[styles.statValue, { color: alerts.length > 0 ? Colors.destructive : Colors.primary }]}>
            {alerts.length}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Avg Score</Text>
          <Text style={[styles.statValue, { color: avgScore > 0 ? getScoreColor(avgScore) : Colors.mutedForeground }]}>
            {avgScore > 0 ? avgScore : '--'}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Critical</Text>
          <Text style={[styles.statValue, { color: critCount > 0 ? Colors.destructive : Colors.mutedForeground }]}>
            {critCount}
          </Text>
        </View>
      </View>

      {/* Severity Breakdown */}
      {alerts.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alert Breakdown</Text>
          <View style={styles.severityRow}>
            {[
              { label: 'Critical', count: critCount, color: Colors.severityCritical, bg: Colors.severityCriticalBg },
              { label: 'High', count: highCount, color: Colors.severityHigh, bg: Colors.severityHighBg },
              { label: 'Medium', count: alerts.filter((a: any) => a.severity === 'medium').length, color: Colors.severityMedium, bg: Colors.severityMediumBg },
              { label: 'Low', count: alerts.filter((a: any) => a.severity === 'low').length, color: Colors.severityLow, bg: Colors.severityLowBg },
            ].map(s => (
              <View key={s.label} style={[styles.severityChip, { backgroundColor: s.bg, borderColor: `${s.color}33` }]}>
                <Text style={[styles.severityCount, { color: s.color }]}>{s.count}</Text>
                <Text style={[styles.severityLabel, { color: s.color }]}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Add Site CTA */}
      <TouchableOpacity style={styles.ctaCard} onPress={() => router.push('/(tabs)/sites')} activeOpacity={0.8}>
        <View>
          <Text style={styles.ctaTitle}>Add a site</Text>
          <Text style={styles.ctaSubtitle}>Start monitoring for vulnerabilities</Text>
        </View>
        <Text style={styles.ctaArrow}>&#9654;</Text>
      </TouchableOpacity>

      {/* Sites */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Monitored Sites</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/sites')}>
            <Text style={styles.viewAll}>View all &#9654;</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 24 }} />
        ) : sites.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No sites monitored</Text>
            <Text style={styles.emptySubtitle}>Add your first website to begin scanning</Text>
          </View>
        ) : (
          sites.slice(0, 5).map((site: any) => (
            <TouchableOpacity
              key={site.id}
              style={styles.siteRow}
              onPress={() => router.push(`/(tabs)/sites/${site.id}` as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.scoreBadge, { borderColor: getScoreColor(site.security_score || 0) }]}>
                <Text style={[styles.scoreText, { color: getScoreColor(site.security_score || 0) }]}>
                  {site.security_score || '--'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.siteName}>{site.name}</Text>
                <Text style={styles.siteUrl}>{site.url}</Text>
              </View>
              {(site.active_alert_count || 0) > 0 && (
                <View style={styles.alertCount}>
                  <Text style={styles.alertCountText}>{site.active_alert_count}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Recent Alerts */}
      {alerts.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Alerts</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/alerts')}>
              <Text style={styles.viewAll}>View all &#9654;</Text>
            </TouchableOpacity>
          </View>
          {alerts.slice(0, 5).map((alert: any) => (
            <View key={alert.id} style={styles.alertRow}>
              <View style={[styles.severityDot, { backgroundColor: getSeverityColor(alert.severity) }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
                <Text style={styles.alertMeta}>{alert.severity?.toUpperCase()} &#183; {alert.site_name}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { marginBottom: 24 },
  title: { fontSize: 24, fontWeight: '900', color: '#ffffff' },
  subtitle: { fontSize: 14, color: '#505050', marginTop: 4 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: Colors.card, borderWidth: 1,
    borderColor: Colors.border, borderRadius: 0, padding: 16,
  },
  statLabel: { fontSize: 12, color: Colors.mutedForeground, fontWeight: '500', marginBottom: 4 },
  statValue: { fontSize: 28, fontWeight: '900' },

  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#ffffff' },
  viewAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },

  severityRow: { flexDirection: 'row', gap: 8 },
  severityChip: {
    flex: 1, borderWidth: 1, borderRadius: 0, padding: 12, alignItems: 'center',
  },
  severityCount: { fontSize: 20, fontWeight: '900' },
  severityLabel: { fontSize: 10, fontWeight: '600', marginTop: 2, textTransform: 'uppercase' },

  ctaCard: {
    backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: 0,
    padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24,
  },
  ctaTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  ctaSubtitle: { fontSize: 13, color: Colors.mutedForeground, marginTop: 2 },
  ctaArrow: { color: Colors.primary, fontSize: 16 },

  emptyCard: {
    backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 0, padding: 32, alignItems: 'center',
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: Colors.foreground, marginBottom: 4 },
  emptySubtitle: { fontSize: 13, color: Colors.mutedForeground, textAlign: 'center' },

  siteRow: {
    backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 0, padding: 14, flexDirection: 'row', alignItems: 'center',
    gap: 12, marginBottom: 6,
  },
  scoreBadge: {
    width: 44, height: 44, borderWidth: 2, borderRadius: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  scoreText: { fontSize: 15, fontWeight: '900' },
  siteName: { fontSize: 14, fontWeight: '600', color: Colors.foreground },
  siteUrl: { fontSize: 12, color: Colors.mutedForeground, marginTop: 2 },
  alertCount: {
    backgroundColor: Colors.severityCriticalBg, borderWidth: 1,
    borderColor: 'rgba(255,0,60,0.2)', paddingHorizontal: 8, paddingVertical: 4,
  },
  alertCountText: { color: Colors.destructive, fontSize: 12, fontWeight: '700' },

  alertRow: {
    backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 0, padding: 14, flexDirection: 'row', alignItems: 'center',
    gap: 12, marginBottom: 6,
  },
  severityDot: { width: 8, height: 8 },
  alertTitle: { fontSize: 14, fontWeight: '600', color: Colors.foreground },
  alertMeta: { fontSize: 11, color: Colors.mutedForeground, marginTop: 2 },
});
