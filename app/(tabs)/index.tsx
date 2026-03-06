import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, getScoreColor, getScoreGrade, getSeverityColor } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { getSites, getAlerts } from '../../lib/api';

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
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [sites, setSites] = useState<SiteData[]>([]);
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [sitesRes, alertsRes] = await Promise.all([
        getSites(),
        getAlerts({ status: 'active' }),
      ]);
      setSites(sitesRes.data?.sites || sitesRes.data || []);
      setAlerts((alertsRes.data?.alerts || alertsRes.data || []).slice(0, 5));
    } catch (e) {
      // API not configured yet
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const avgScore = sites.length > 0
    ? Math.round(sites.reduce((sum, s) => sum + (s.security_score || 0), 0) / sites.length)
    : 0;

  const criticalAlerts = alerts.filter(a => a.severity === 'critical' || a.severity === 'high').length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back</Text>
        <Text style={styles.title}>Security Dashboard</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { borderColor: `${Colors.primary}30` }]}>
          <Text style={styles.statValue}>{sites.length}</Text>
          <Text style={styles.statLabel}>Sites</Text>
        </View>
        <View style={[styles.statCard, { borderColor: `${getScoreColor(avgScore)}30` }]}>
          <Text style={[styles.statValue, { color: getScoreColor(avgScore) }]}>
            {avgScore > 0 ? getScoreGrade(avgScore) : '--'}
          </Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>
        <View style={[styles.statCard, { borderColor: criticalAlerts > 0 ? `${Colors.danger}30` : `${Colors.accent}30` }]}>
          <Text style={[styles.statValue, { color: criticalAlerts > 0 ? Colors.danger : Colors.accent }]}>
            {criticalAlerts}
          </Text>
          <Text style={styles.statLabel}>Critical</Text>
        </View>
      </View>

      {/* Quick Scan */}
      <TouchableOpacity style={styles.scanButton} onPress={() => router.push('/(tabs)/sites')} activeOpacity={0.8}>
        <Text style={styles.scanButtonIcon}>🛡️</Text>
        <View>
          <Text style={styles.scanButtonTitle}>Run a Security Scan</Text>
          <Text style={styles.scanButtonSubtitle}>Check your sites for vulnerabilities</Text>
        </View>
      </TouchableOpacity>

      {/* Recent Sites */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Sites</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/sites')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: 20 }} />
        ) : sites.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🌐</Text>
            <Text style={styles.emptyTitle}>No sites yet</Text>
            <Text style={styles.emptySubtitle}>Add your first website to start scanning</Text>
          </View>
        ) : (
          sites.slice(0, 3).map(site => (
            <TouchableOpacity
              key={site.id}
              style={styles.siteCard}
              onPress={() => router.push(`/(tabs)/sites/${site.id}` as any)}
              activeOpacity={0.7}
            >
              <View style={styles.siteCardLeft}>
                <View style={[styles.scoreCircle, { borderColor: getScoreColor(site.security_score || 0) }]}>
                  <Text style={[styles.scoreText, { color: getScoreColor(site.security_score || 0) }]}>
                    {site.security_score || '--'}
                  </Text>
                </View>
                <View>
                  <Text style={styles.siteName}>{site.name}</Text>
                  <Text style={styles.siteUrl}>{site.url}</Text>
                </View>
              </View>
              {(site.active_alert_count || 0) > 0 && (
                <View style={styles.alertBadge}>
                  <Text style={styles.alertBadgeText}>{site.active_alert_count}</Text>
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
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {alerts.map(alert => (
            <View key={alert.id} style={styles.alertCard}>
              <View style={[styles.severityDot, { backgroundColor: getSeverityColor(alert.severity) }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.alertTitle}>{alert.title}</Text>
                <Text style={styles.alertMeta}>{alert.severity.toUpperCase()} - {alert.site_name}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  header: { marginBottom: 20 },
  greeting: { fontSize: 14, color: Colors.textMuted },
  title: { fontSize: 28, fontWeight: '700', color: Colors.textPrimary, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1, backgroundColor: Colors.backgroundCard, borderRadius: 12,
    borderWidth: 1, padding: 16, alignItems: 'center',
  },
  statValue: { fontSize: 28, fontWeight: '700', color: Colors.textPrimary },
  statLabel: { fontSize: 12, color: Colors.textMuted, marginTop: 4, fontWeight: '600' },
  scanButton: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: `${Colors.primary}30`, padding: 20, flexDirection: 'row',
    alignItems: 'center', gap: 16, marginBottom: 24,
  },
  scanButtonIcon: { fontSize: 36 },
  scanButtonTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  scanButtonSubtitle: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  seeAll: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 32, alignItems: 'center',
  },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  emptySubtitle: { fontSize: 14, color: Colors.textMuted, textAlign: 'center' },
  siteCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between', marginBottom: 8,
  },
  siteCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  scoreCircle: {
    width: 48, height: 48, borderRadius: 24, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center', backgroundColor: `${Colors.backgroundDark}80`,
  },
  scoreText: { fontSize: 16, fontWeight: '700' },
  siteName: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  siteUrl: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  alertBadge: {
    backgroundColor: Colors.danger, borderRadius: 12,
    paddingHorizontal: 8, paddingVertical: 4, minWidth: 24, alignItems: 'center',
  },
  alertBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  alertCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 12, marginBottom: 8,
  },
  severityDot: { width: 10, height: 10, borderRadius: 5 },
  alertTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  alertMeta: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
});
