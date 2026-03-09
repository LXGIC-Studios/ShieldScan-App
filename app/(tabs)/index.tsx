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
import { getSites, getAlerts } from '../../lib/api';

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

// Demo data
const DEMO_SITES = [
  { id: '1', name: 'lxgicstudios.com', url: 'https://lxgicstudios.com', security_score: 87, is_verified: true, active_alert_count: 2 },
  { id: '2', name: 'cheflxgic.com', url: 'https://cheflxgic.com', security_score: 72, is_verified: true, active_alert_count: 5 },
  { id: '3', name: 'lxgic-vault.vercel.app', url: 'https://lxgic-vault.vercel.app', security_score: 94, is_verified: true, active_alert_count: 0 },
  { id: '4', name: 'chore-champ.vercel.app', url: 'https://chore-champ-two.vercel.app', security_score: 45, is_verified: false, active_alert_count: 8 },
  { id: '5', name: 'apex-plumbing.com', url: 'https://apex-plumbing-co.vercel.app', security_score: 63, is_verified: true, active_alert_count: 3 },
];

const DEMO_ALERTS = [
  { id: 'a1', severity: 'critical', title: 'SQL Injection in /api/auth', cve_id: 'CVE-2026-1847', site_name: 'cheflxgic.com', status: 'open', created_at: '2026-03-06T14:30:00Z' },
  { id: 'a2', severity: 'critical', title: 'RCE via file upload bypass', cve_id: 'CVE-2026-2201', site_name: 'chore-champ.vercel.app', status: 'open', created_at: '2026-03-06T11:15:00Z' },
  { id: 'a3', severity: 'high', title: 'XSS in search parameter', cve_id: 'CVE-2026-0983', site_name: 'lxgicstudios.com', status: 'investigating', created_at: '2026-03-05T22:00:00Z' },
  { id: 'a4', severity: 'high', title: 'Exposed .env file detected', cve_id: null, site_name: 'cheflxgic.com', status: 'open', created_at: '2026-03-05T16:45:00Z' },
  { id: 'a5', severity: 'medium', title: 'Missing Content-Security-Policy', cve_id: null, site_name: 'apex-plumbing.com', status: 'open', created_at: '2026-03-05T09:20:00Z' },
  { id: 'a6', severity: 'medium', title: 'Outdated TLS 1.1 supported', cve_id: null, site_name: 'chore-champ.vercel.app', status: 'open', created_at: '2026-03-04T18:00:00Z' },
  { id: 'a7', severity: 'low', title: 'Missing X-Frame-Options header', cve_id: null, site_name: 'lxgicstudios.com', status: 'open', created_at: '2026-03-04T12:30:00Z' },
  { id: 'a8', severity: 'low', title: 'Cookie without Secure flag', cve_id: null, site_name: 'cheflxgic.com', status: 'resolved', created_at: '2026-03-03T20:10:00Z' },
];

const DEMO_TREND = [
  { day: 'Mon', critical: 1, high: 3, medium: 4, low: 2 },
  { day: 'Tue', critical: 2, high: 2, medium: 5, low: 3 },
  { day: 'Wed', critical: 1, high: 4, medium: 3, low: 2 },
  { day: 'Thu', critical: 3, high: 3, medium: 6, low: 4 },
  { day: 'Fri', critical: 2, high: 5, medium: 4, low: 2 },
  { day: 'Sat', critical: 1, high: 2, medium: 3, low: 1 },
  { day: 'Sun', critical: 2, high: 3, medium: 5, low: 3 },
];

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
      const s = sitesRes.data?.sites || sitesRes.data || [];
      const a = (alertsRes.data?.alerts || alertsRes.data || []).slice(0, 10);
      setSites(s.length > 0 ? s : DEMO_SITES);
      setAlerts(a.length > 0 ? a : DEMO_ALERTS);
    } catch (e) {
      setSites(DEMO_SITES);
      setAlerts(DEMO_ALERTS);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false); };

  const avgScore = sites.length > 0
    ? Math.round(sites.reduce((s: number, x: any) => s + (x.security_score || 0), 0) / sites.length) : 0;
  const critCount = alerts.filter((a: any) => a.severity === 'critical').length;
  const highCount = alerts.filter((a: any) => a.severity === 'high').length;
  const medCount = alerts.filter((a: any) => a.severity === 'medium').length;
  const lowCount = alerts.filter((a: any) => a.severity === 'low').length;
  const trendMax = Math.max(...DEMO_TREND.map(d => d.critical + d.high + d.medium + d.low), 1);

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

      {/* Stats Grid */}
      <View style={s.statsGrid}>
        <StatCard title="Total Sites" value={String(sites.length)} icon={<Globe size={18} color="#3399ff" />} sub={`${sites.filter((x: any) => x.is_verified).length} verified`} accent="#3399ff" />
        <StatCard title="Active Alerts" value={String(alerts.length)} icon={<AlertTriangle size={18} color={Colors.severityHigh} />} sub={`${critCount} critical, ${highCount} high`} accent={critCount > 0 ? Colors.severityCritical : Colors.severityHigh} valueColor={alerts.length > 0 ? Colors.severityCritical : undefined} />
        <StatCard title="Avg Score" value={avgScore > 0 ? String(avgScore) : '--'} icon={<ShieldCheck size={18} color={Colors.primary} />} sub="Across all sites" suffix="/100" accent={Colors.primary} valueColor={avgScore > 0 ? getScoreColor(avgScore) : '#505050'} />
        <StatCard title="Next Scan" value="2h 14m" icon={<Clock size={18} color={Colors.purple} />} sub="For cheflxgic.com" accent={Colors.purple} small />
      </View>

      {/* Vulnerability Trend */}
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
              {DEMO_TREND.map((d, i) => {
                const total = d.critical + d.high + d.medium + d.low;
                return (
                  <View key={i} style={s.barCol}>
                    <View style={[s.barStack, { height: `${(total / trendMax) * 100}%` as any }]}>
                      {d.critical > 0 && <View style={{ flex: d.critical, backgroundColor: Colors.severityCritical }} />}
                      {d.high > 0 && <View style={{ flex: d.high, backgroundColor: Colors.severityHigh }} />}
                      {d.medium > 0 && <View style={{ flex: d.medium, backgroundColor: Colors.severityMedium }} />}
                      {d.low > 0 && <View style={{ flex: d.low, backgroundColor: Colors.severityLow }} />}
                    </View>
                    <Text style={s.xLabel}>{d.day}</Text>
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

      {/* Sites Health */}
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
