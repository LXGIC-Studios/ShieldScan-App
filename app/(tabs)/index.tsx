import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Globe, AlertTriangle, ShieldCheck, Clock, Plus, Bell,
  ArrowRight, ExternalLink,
} from 'lucide-react-native';
import { Colors, Fonts, getScoreColor, getScoreBg, getSeverityColor, getSeverityBg, formatRelativeTime } from '../../constants/theme';
import { useAuth } from '../../lib/auth';
import { getSites, getAlerts, getDashboardStats } from '../../lib/api';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_GAP = 8;
const CARD_W = (SCREEN_W - 40 - CARD_GAP) / 2;

// Web-matched severity palette
const SEV: Record<string, { color: string; bg: string; border: string }> = {
  critical: { color: Colors.severityCritical, bg: Colors.severityCriticalBg, border: 'rgba(255,0,60,0.2)' },
  high:     { color: Colors.severityHigh, bg: Colors.severityHighBg, border: 'rgba(255,0,128,0.2)' },
  medium:   { color: Colors.severityMedium, bg: Colors.severityMediumBg, border: 'rgba(204,255,0,0.2)' },
  low:      { color: Colors.severityLow, bg: Colors.severityLowBg, border: 'rgba(0,255,204,0.2)' },
};
function getSev(s: string) { return SEV[s?.toLowerCase()] || SEV.low; }

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [sites, setSites] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, sitesRes, alertsRes] = await Promise.allSettled([
        getDashboardStats(),
        getSites({ page: 1, limit: 20 }),
        getAlerts({ page: 1, limit: 10 }),
      ]);

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data?.data || statsRes.value.data || null);
      }

      if (sitesRes.status === 'fulfilled') {
        const d = sitesRes.value.data;
        setSites(d?.data || d?.sites || []);
      }

      if (alertsRes.status === 'fulfilled') {
        const d = alertsRes.value.data;
        setAlerts((d?.data || d?.alerts || []).slice(0, 10));
      }
    } catch (e) {
      // Fail silently, show empty state
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  // Use stats from API if available, otherwise compute from sites/alerts
  const totalSites = stats?.total_sites ?? sites.length;
  const verifiedSites = stats?.verified_sites ?? sites.filter((x: any) => x.is_verified).length;
  const activeAlerts = stats?.active_alerts ?? alerts.length;
  const avgScore = stats?.avg_security_score
    ? Math.round(stats.avg_security_score)
    : sites.length > 0
      ? Math.round(sites.reduce((s: number, x: any) => s + (x.security_score || 0), 0) / sites.length)
      : 0;

  const severityBreakdown = stats?.severity_breakdown || {};
  const critCount = severityBreakdown.critical ?? alerts.filter((a: any) => a.severity === 'critical').length;
  const highCount = severityBreakdown.high ?? alerts.filter((a: any) => a.severity === 'high').length;
  const medCount = severityBreakdown.medium ?? alerts.filter((a: any) => a.severity === 'medium').length;
  const lowCount = severityBreakdown.low ?? alerts.filter((a: any) => a.severity === 'low').length;

  // Trend data - will be populated from API when available
  const trendData = stats?.trend || [];
  const hasTrend = trendData.length > 0;
  const trendMax = hasTrend
    ? Math.max(...trendData.map((d: any) => (d.critical || 0) + (d.high || 0) + (d.medium || 0) + (d.low || 0)), 1)
    : 1;

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 20 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header */}
      <View style={s.headerRow}>
        <View>
          <Text style={s.title}>Dashboard</Text>
          <Text style={s.subtitle}>Security posture overview</Text>
        </View>
        <View style={s.headerActions}>
          <TouchableOpacity style={s.outlineBtn} onPress={() => router.push('/(tabs)/alerts')}>
            <Bell size={14} color={Colors.foreground} />
            <Text style={s.outlineBtnText}>Alerts</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.primaryBtn} onPress={() => router.push('/(tabs)/sites')}>
            <Plus size={14} color="#000000" />
            <Text style={s.primaryBtnText}>Add Site</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: 60 }} />
      ) : (
        <>
          {/* Stats Grid */}
          <View style={s.statsGrid}>
            <StatCard title="Total Sites" value={String(totalSites)} icon={<Globe size={18} color="#3399ff" />} sub={`${verifiedSites} verified`} accent="#3399ff" />
            <StatCard title="Active Alerts" value={String(activeAlerts)} icon={<AlertTriangle size={18} color={Colors.severityHigh} />} sub={`${critCount} critical, ${highCount} high`} accent={critCount > 0 ? Colors.severityCritical : Colors.severityHigh} valueColor={activeAlerts > 0 ? Colors.severityCritical : undefined} />
            <StatCard title="Avg Score" value={avgScore > 0 ? String(avgScore) : '--'} icon={<ShieldCheck size={18} color={Colors.primary} />} sub="Across all sites" suffix="/100" accent={Colors.primary} valueColor={avgScore > 0 ? getScoreColor(avgScore) : '#505050'} />
            <StatCard title="Monitored" value={String(totalSites)} icon={<Clock size={18} color={Colors.purple} />} sub="Active monitoring" accent={Colors.purple} small />
          </View>

          {/* Vulnerability Trend - only show if we have data */}
          {hasTrend && (
            <View style={s.card}>
              <Text style={s.sectionLabel}>VULNERABILITY TREND</Text>
              <View style={s.trendWrap}>
                <View style={s.yAxis}>
                  {[trendMax, Math.round(trendMax * 0.66), Math.round(trendMax * 0.33), 0].map((v, i) => (
                    <Text key={i} style={s.yLabel}>{v}</Text>
                  ))}
                </View>
                <View style={s.chartArea}>
                  {[0,1,2,3].map(i => <View key={i} style={[s.gridLine, { top: `${i * 33.3}%` as any }]} />)}
                  <View style={s.barsRow}>
                    {trendData.map((d: any, i: number) => {
                      const total = (d.critical || 0) + (d.high || 0) + (d.medium || 0) + (d.low || 0);
                      return (
                        <View key={i} style={s.barCol}>
                          <View style={[s.barStack, { height: `${(total / trendMax) * 100}%` as any }]}>
                            {(d.critical || 0) > 0 && <View style={{ flex: d.critical, backgroundColor: Colors.severityCritical }} />}
                            {(d.high || 0) > 0 && <View style={{ flex: d.high, backgroundColor: Colors.severityHigh }} />}
                            {(d.medium || 0) > 0 && <View style={{ flex: d.medium, backgroundColor: Colors.severityMedium }} />}
                            {(d.low || 0) > 0 && <View style={{ flex: d.low, backgroundColor: Colors.severityLow }} />}
                          </View>
                          <Text style={s.xLabel}>{d.day || d.label || ''}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              </View>
              <View style={s.legendRow}>
                {[
                  { label: 'Critical', color: Colors.severityCritical },
                  { label: 'High', color: Colors.severityHigh },
                  { label: 'Medium', color: Colors.severityMedium },
                  { label: 'Low', color: Colors.severityLow },
                ].map(l => (
                  <View key={l.label} style={s.legendItem}>
                    <View style={[s.legendDot, { backgroundColor: l.color }]} />
                    <Text style={s.legendText}>{l.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Severity Breakdown */}
          <View style={s.card}>
            <Text style={s.sectionLabel}>SEVERITY BREAKDOWN</Text>
            <View style={s.breakdownRow}>
              {[
                { label: 'Critical', count: critCount, ...SEV.critical },
                { label: 'High', count: highCount, ...SEV.high },
                { label: 'Medium', count: medCount, ...SEV.medium },
                { label: 'Low', count: lowCount, ...SEV.low },
              ].map(x => (
                <View key={x.label} style={[s.breakdownChip, { backgroundColor: x.bg, borderColor: x.border }]}>
                  <Text style={[s.breakdownCount, { color: x.color }]}>{x.count}</Text>
                  <Text style={[s.breakdownLabel, { color: x.color }]}>{x.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Recent Alerts */}
          {alerts.length > 0 && (
            <View style={s.card}>
              <View style={s.cardHeader}>
                <Text style={[s.sectionLabel, { marginBottom: 0 }]}>RECENT ALERTS</Text>
                <TouchableOpacity style={s.ghostBtn} onPress={() => router.push('/(tabs)/alerts')}>
                  <Text style={s.ghostBtnText}>View all</Text>
                  <ArrowRight size={12} color={Colors.foreground} />
                </TouchableOpacity>
              </View>
              <View style={s.tableHead}>
                <Text style={[s.th, { width: 72 }]}>Severity</Text>
                <Text style={[s.th, { flex: 1 }]}>Alert</Text>
                <Text style={[s.th, { width: 80, textAlign: 'right' }]}>Status</Text>
              </View>
              {alerts.slice(0, 6).map((a: any) => {
                const sv = getSev(a.severity);
                return (
                  <TouchableOpacity key={a.id} style={s.tableRow} activeOpacity={0.6}>
                    <View style={[s.badge, { backgroundColor: sv.bg, borderColor: sv.border }]}>
                      <Text style={[s.badgeText, { color: sv.color }]}>{a.severity?.toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={s.alertTitle} numberOfLines={1}>{a.cve_id || a.title}</Text>
                      <Text style={s.alertSub}>{a.site_name}</Text>
                    </View>
                    <View style={s.statusPill}>
                      <Text style={s.statusText}>{a.status}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Sites Health */}
          {sites.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <View style={s.cardHeader}>
                <Text style={[s.sectionLabel, { marginBottom: 0 }]}>SITES HEALTH</Text>
                <TouchableOpacity style={s.ghostBtn} onPress={() => router.push('/(tabs)/sites')}>
                  <Text style={s.ghostBtnText}>View all</Text>
                  <ArrowRight size={12} color={Colors.foreground} />
                </TouchableOpacity>
              </View>
              {sites.map((site: any) => {
                const sc = site.security_score || 0;
                return (
                  <TouchableOpacity key={site.id} style={s.siteCard} onPress={() => router.push(`/(tabs)/sites/${site.id}` as any)} activeOpacity={0.7}>
                    <View style={s.siteTop}>
                      <Text style={s.siteName} numberOfLines={1}>{site.name}</Text>
                      <View style={[s.scoreBox, { backgroundColor: getScoreBg(sc) }]}>
                        <Text style={[s.scoreNum, { color: getScoreColor(sc) }]}>{sc}</Text>
                      </View>
                    </View>
                    <View style={s.siteUrlRow}>
                      <ExternalLink size={11} color="#404040" />
                      <Text style={s.siteUrl} numberOfLines={1}>{site.url}</Text>
                    </View>
                    <View style={s.siteBadges}>
                      {site.is_verified ? (
                        <View style={[s.siteBadge, { borderColor: 'rgba(0,255,204,0.3)' }]}>
                          <Text style={[s.siteBadgeText, { color: Colors.primary }]}>Verified</Text>
                        </View>
                      ) : (
                        <View style={[s.siteBadge, { borderColor: 'rgba(204,255,0,0.2)' }]}>
                          <Text style={[s.siteBadgeText, { color: Colors.yellow }]}>Unverified</Text>
                        </View>
                      )}
                      {(site.active_alert_count || 0) > 0 && (
                        <View style={[s.siteBadge, { backgroundColor: Colors.severityCriticalBg, borderColor: 'rgba(255,0,60,0.2)' }]}>
                          <Text style={[s.siteBadgeText, { color: '#ff5577' }]}>
                            {site.active_alert_count} alert{site.active_alert_count !== 1 ? 's' : ''}
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Empty state if no sites */}
          {sites.length === 0 && !loading && (
            <View style={s.card}>
              <View style={{ alignItems: 'center', padding: 20 }}>
                <Globe size={32} color={Colors.mutedForeground} />
                <Text style={[s.sectionLabel, { marginTop: 12, marginBottom: 4, textAlign: 'center' }]}>NO SITES YET</Text>
                <Text style={{ color: '#505050', fontSize: 12, textAlign: 'center' }}>Add your first site to start monitoring</Text>
                <TouchableOpacity style={[s.primaryBtn, { marginTop: 16 }]} onPress={() => router.push('/(tabs)/sites/new' as any)}>
                  <Plus size={14} color="#000000" />
                  <Text style={s.primaryBtnText}>Add Site</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

function StatCard({ title, value, icon, sub, suffix, accent, valueColor, small }: {
  title: string; value: string; icon: React.ReactNode; sub?: string;
  suffix?: string; accent?: string; valueColor?: string; small?: boolean;
}) {
  return (
    <View style={[s.statCard, accent ? { borderLeftWidth: 2, borderLeftColor: accent } : {}]}>
      <View style={s.statTop}>
        <Text style={s.statLabel}>{title}</Text>
        {icon}
      </View>
      <View style={s.statValRow}>
        <Text style={[s.statValue, small && { fontSize: 20 }, valueColor ? { color: valueColor } : {}]}>{value}</Text>
        {suffix && <Text style={s.statSuffix}>{suffix}</Text>}
      </View>
      {sub ? <Text style={s.statSub}>{sub}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Header
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontSize: 24, fontFamily: Fonts.displayBold, color: '#ffffff' },
  subtitle: { fontSize: 13, fontFamily: Fonts.display, color: '#505050', marginTop: 4 },
  headerActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  outlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, paddingVertical: 8 },
  outlineBtnText: { color: Colors.foreground, fontSize: 12, fontFamily: Fonts.displayMedium },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8 },
  primaryBtnText: { color: '#000000', fontSize: 12, fontFamily: Fonts.displayBold },

  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP, marginBottom: 16 },
  statCard: { width: CARD_W, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statLabel: { fontSize: 10, fontFamily: Fonts.displayBold, color: '#505050', letterSpacing: 1.2, textTransform: 'uppercase' },
  statValRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 10 },
  statValue: { fontSize: 30, fontFamily: Fonts.monoBold, color: '#ffffff' },
  statSuffix: { fontSize: 13, fontFamily: Fonts.mono, color: '#404040', marginLeft: 2 },
  statSub: { fontSize: 11, fontFamily: Fonts.display, color: '#404040', marginTop: 6 },

  // Card
  card: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, padding: 20, marginBottom: 16 },
  sectionLabel: { fontSize: 10, fontFamily: Fonts.displayBold, color: '#606060', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  ghostBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ghostBtnText: { color: Colors.foreground, fontSize: 12, fontFamily: Fonts.displayMedium },

  // Trend chart
  trendWrap: { flexDirection: 'row', height: 180 },
  yAxis: { width: 24, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: 6 },
  yLabel: { fontSize: 9, fontFamily: Fonts.mono, color: '#404040' },
  chartArea: { flex: 1, position: 'relative' },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: Colors.border },
  barsRow: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: 18 },
  barCol: { alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' },
  barStack: { width: 20, flexDirection: 'column', overflow: 'hidden' },
  xLabel: { fontSize: 9, fontFamily: Fonts.mono, color: '#404040', marginTop: 6 },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8 },
  legendText: { fontSize: 10, fontFamily: Fonts.display, color: '#707070' },

  // Breakdown
  breakdownRow: { flexDirection: 'row', gap: 8 },
  breakdownChip: { flex: 1, borderWidth: 1, padding: 14, alignItems: 'center', justifyContent: 'center' },
  breakdownCount: { fontSize: 24, fontFamily: Fonts.monoBold },
  breakdownLabel: { fontSize: 9, fontFamily: Fonts.displayBold, marginTop: 4, letterSpacing: 0.5 },

  // Alert table
  tableHead: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: Colors.border, paddingBottom: 10, marginBottom: 2 },
  th: { fontSize: 10, fontFamily: Fonts.displayMedium, color: '#505050' },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#0c0c0c' },
  badge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 9, fontFamily: Fonts.displayBold, letterSpacing: 0.5 },
  alertTitle: { fontSize: 13, fontFamily: Fonts.displayMedium, color: '#ffffff' },
  alertSub: { fontSize: 11, fontFamily: Fonts.display, color: '#505050', marginTop: 2 },
  statusPill: { borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 'auto' },
  statusText: { fontSize: 9, fontFamily: Fonts.displayMedium, color: '#707070', textTransform: 'capitalize' },

  // Site cards
  siteCard: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, padding: 16, marginBottom: 8 },
  siteTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  siteName: { fontSize: 14, fontFamily: Fonts.displayMedium, color: '#ffffff', flex: 1, marginRight: 8 },
  scoreBox: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  scoreNum: { fontSize: 13, fontFamily: Fonts.monoBold },
  siteUrlRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  siteUrl: { fontSize: 11, fontFamily: Fonts.mono, color: '#404040' },
  siteBadges: { flexDirection: 'row', gap: 6 },
  siteBadge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3 },
  siteBadgeText: { fontSize: 9, fontFamily: Fonts.displayBold },
});
