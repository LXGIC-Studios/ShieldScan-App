import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bell, ChevronRight } from 'lucide-react-native';
import { Colors, getSeverityColor, getStatusColor, formatDate } from '../../../../constants/theme';
import { getSiteAlerts } from '../../../../lib/api';

interface AlertItem {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  cve_id: string;
  matched_technology: string;
  matched_version: string;
  created_at: string;
}

const STATUSES = ['all', 'new', 'acknowledged', 'resolved', 'dismissed'] as const;

export default function SiteAlertsScreen() {
  const insets = useSafeAreaInsets();
  const { siteId } = useLocalSearchParams<{ siteId: string }>();
  const router = useRouter();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [error, setError] = useState(false);

  const fetchAlerts = useCallback(async () => {
    if (!siteId) return;
    try {
      setError(false);
      const res = await getSiteAlerts(siteId, { limit: 100, sort: '-created_at' });
      const d = res.data;
      setAlerts(d?.data || d?.alerts || d || []);
    } catch { setError(true); }
    setLoading(false);
  }, [siteId]);

  React.useEffect(() => { fetchAlerts(); }, [fetchAlerts]);
  const onRefresh = async () => { setRefreshing(true); await fetchAlerts(); setRefreshing(false); };

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return alerts;
    return alerts.filter(a => a.status === statusFilter);
  }, [alerts, statusFilter]);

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

      <Text style={styles.title}>SITE ALERTS</Text>
      <Text style={styles.count}>{filtered.length} alert{filtered.length !== 1 ? 's' : ''}</Text>

      {/* Status filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {STATUSES.map(s => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, statusFilter === s && styles.filterChipActive]}
            onPress={() => setStatusFilter(s)}
          >
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>
              {s === 'all' ? 'ALL' : s.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator color={Colors.electricBlue} size="large" style={{ marginTop: 60 }} />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyCard}>
          <Bell size={32} color={Colors.textDisabled} />
          <Text style={styles.emptyTitle}>NO ALERTS</Text>
          <Text style={styles.emptySubtitle}>
            {alerts.length === 0 ? 'No alerts for this site yet' : 'No alerts match current filters'}
          </Text>
        </View>
      ) : (
        filtered.map(alert => (
          <TouchableOpacity
            key={alert.id}
            style={styles.alertCard}
            onPress={() => router.push(`/alert/${alert.id}` as never)}
            activeOpacity={0.7}
          >
            <View style={[styles.sevBar, { backgroundColor: getSeverityColor(alert.severity) }]} />
            <View style={{ flex: 1 }}>
              <View style={styles.alertHeader}>
                <View style={[styles.sevBadge, {
                  backgroundColor: `${getSeverityColor(alert.severity)}15`,
                  borderColor: `${getSeverityColor(alert.severity)}40`,
                }]}>
                  <Text style={[styles.sevBadgeText, { color: getSeverityColor(alert.severity) }]}>
                    {alert.severity.toUpperCase()}
                  </Text>
                </View>
                {alert.cve_id && <Text style={styles.cveText}>{alert.cve_id}</Text>}
              </View>
              <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
              {alert.matched_technology && (
                <Text style={styles.techText}>
                  {alert.matched_technology}{alert.matched_version ? ` ${alert.matched_version}` : ''}
                </Text>
              )}
              <View style={styles.alertFooter}>
                <View style={[styles.statusBadge, { borderColor: `${getStatusColor(alert.status)}40` }]}>
                  <Text style={[styles.statusBadgeText, { color: getStatusColor(alert.status) }]}>
                    {(alert.status || 'new').toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.dateText}>{formatDate(alert.created_at)}</Text>
              </View>
            </View>
            <ChevronRight size={14} color={Colors.textDisabled} />
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  backText: { color: Colors.electricBlue, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 2 },
  count: { fontSize: 12, color: Colors.textMuted, marginTop: 4, marginBottom: 16 },
  filterRow: { flexDirection: 'row', marginBottom: 16 },
  filterChip: {
    backgroundColor: Colors.backgroundCard, borderWidth: 2, borderColor: Colors.border,
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8,
  },
  filterChipActive: { backgroundColor: `${Colors.electricBlue}15`, borderColor: Colors.electricBlue },
  filterText: { color: Colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  filterTextActive: { color: Colors.electricBlue },

  alertCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 10, marginBottom: 8,
  },
  sevBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  alertHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  sevBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2 },
  sevBadgeText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  cveText: { fontSize: 10, color: Colors.electricBlue, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  alertTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  techText: { fontSize: 10, color: Colors.textMuted, marginBottom: 6 },
  alertFooter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  statusBadgeText: { fontSize: 8, fontWeight: '800', letterSpacing: 0.5 },
  dateText: { fontSize: 10, color: Colors.textDisabled },

  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: Colors.textPrimary, marginTop: 12, letterSpacing: 2 },
  emptySubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
});
