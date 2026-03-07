import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, AlertTriangle, ChevronRight } from 'lucide-react-native';
import { Colors, getSeverityColor, getStatusColor, formatDate } from '../../constants/theme';
import { getAlerts, updateAlert } from '../../lib/api';

interface AlertItem {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  site_name: string;
  cve_id: string;
  created_at: string;
}

const STATUSES = ['all', 'new', 'acknowledged', 'resolved', 'dismissed'] as const;
const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'] as const;

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const fetchAlerts = useCallback(async () => {
    try {
      setError(false);
      const params: Record<string, unknown> = { page, limit: 20, sort: '-created_at' };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (severityFilter.length > 0) params.severity = severityFilter.join(',');
      const res = await getAlerts(params);
      const d = res.data;
      setAlerts(d?.data || d?.alerts || d || []);
      if (d?.pagination) setTotalPages(d.pagination.total_pages || 1);
    } catch {
      setError(true);
    }
    setLoading(false);
  }, [statusFilter, severityFilter, page]);

  React.useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAlerts();
    setRefreshing(false);
  };

  const handleBulkAction = async (action: string) => {
    if (selectedIds.size === 0) return;
    try {
      await Promise.all(
        Array.from(selectedIds).map(id => updateAlert(id, { status: action }))
      );
      setSelectedIds(new Set());
      await fetchAlerts();
    } catch {}
  };

  const toggleSeverity = (sev: string) => {
    setSeverityFilter(prev =>
      prev.includes(sev) ? prev.filter(s => s !== sev) : [...prev, sev]
    );
    setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16,
      }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.electricBlue} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerLabel}>THREAT CENTER</Text>
        <Text style={styles.title}>ALERTS</Text>
      </View>

      {/* Status filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {STATUSES.map(s => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, statusFilter === s && styles.filterChipActive]}
            onPress={() => { setStatusFilter(s); setPage(1); }}
          >
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>
              {s === 'all' ? 'ALL' : s.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Severity filters */}
      <View style={styles.sevFilterRow}>
        {SEVERITIES.map(sev => (
          <TouchableOpacity
            key={sev}
            style={[
              styles.sevChip,
              severityFilter.includes(sev) && {
                backgroundColor: `${getSeverityColor(sev)}20`,
                borderColor: `${getSeverityColor(sev)}60`,
              },
            ]}
            onPress={() => toggleSeverity(sev)}
          >
            <View style={[styles.sevDot, { backgroundColor: getSeverityColor(sev) }]} />
            <Text style={[
              styles.sevChipText,
              severityFilter.includes(sev) && { color: getSeverityColor(sev) },
            ]}>
              {sev.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bulk actions */}
      {selectedIds.size > 0 && (
        <View style={styles.bulkBar}>
          <Text style={styles.bulkCount}>{selectedIds.size} SELECTED</Text>
          <TouchableOpacity style={styles.bulkBtn} onPress={() => handleBulkAction('acknowledged')}>
            <Text style={styles.bulkBtnText}>ACK</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bulkBtn} onPress={() => handleBulkAction('resolved')}>
            <Text style={[styles.bulkBtnText, { color: Colors.acidGreen }]}>RESOLVE</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bulkBtn} onPress={() => handleBulkAction('dismissed')}>
            <Text style={[styles.bulkBtnText, { color: Colors.textMuted }]}>DISMISS</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      {loading ? (
        <ActivityIndicator color={Colors.electricBlue} size="large" style={{ marginTop: 60 }} />
      ) : error ? (
        <View style={styles.emptyCard}>
          <AlertTriangle size={32} color={Colors.danger} />
          <Text style={styles.emptyTitle}>LOAD FAILED</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryText}>RETRY</Text>
          </TouchableOpacity>
        </View>
      ) : alerts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Bell size={32} color={Colors.textDisabled} />
          <Text style={styles.emptyTitle}>ALL CLEAR</Text>
          <Text style={styles.emptySubtitle}>No alerts match your current filters</Text>
        </View>
      ) : (
        alerts.map(alert => (
          <TouchableOpacity
            key={alert.id}
            style={[styles.alertCard, selectedIds.has(alert.id) && styles.alertCardSelected]}
            onPress={() => router.push(`/alert/${alert.id}` as never)}
            onLongPress={() => toggleSelect(alert.id)}
            activeOpacity={0.7}
          >
            <View style={[styles.sevBarLeft, { backgroundColor: getSeverityColor(alert.severity) }]} />
            <View style={{ flex: 1 }}>
              <View style={styles.alertCardHeader}>
                <View style={[styles.severityBadge, {
                  backgroundColor: `${getSeverityColor(alert.severity)}15`,
                  borderColor: `${getSeverityColor(alert.severity)}40`,
                }]}>
                  <Text style={[styles.severityText, { color: getSeverityColor(alert.severity) }]}>
                    {alert.severity.toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.statusBadge, {
                  borderColor: `${getStatusColor(alert.status || 'new')}40`,
                }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(alert.status || 'new') }]}>
                    {(alert.status || 'NEW').toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
              {alert.description && (
                <Text style={styles.alertDesc} numberOfLines={2}>{alert.description}</Text>
              )}
              <View style={styles.alertFooter}>
                <Text style={styles.alertSite}>{alert.site_name || '--'}</Text>
                {alert.cve_id && <Text style={styles.alertCve}>{alert.cve_id}</Text>}
                <Text style={styles.alertDate}>{formatDate(alert.created_at)}</Text>
              </View>
            </View>
            <ChevronRight size={14} color={Colors.textDisabled} />
          </TouchableOpacity>
        ))
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, page <= 1 && styles.pageBtnDisabled]}
            onPress={() => page > 1 && setPage(page - 1)}
            disabled={page <= 1}
          >
            <Text style={styles.pageBtnText}>◄ PREV</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>{page} / {totalPages}</Text>
          <TouchableOpacity
            style={[styles.pageBtn, page >= totalPages && styles.pageBtnDisabled]}
            onPress={() => page < totalPages && setPage(page + 1)}
            disabled={page >= totalPages}
          >
            <Text style={styles.pageBtnText}>NEXT ►</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  header: { marginBottom: 16 },
  headerLabel: { fontSize: 10, color: Colors.hotPink, letterSpacing: 3, fontWeight: '700' },
  title: { fontSize: 32, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 2 },

  // Filters
  filterRow: { flexDirection: 'row', marginBottom: 12 },
  filterChip: {
    backgroundColor: Colors.backgroundCard, borderWidth: 2, borderColor: Colors.border,
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8,
  },
  filterChipActive: { backgroundColor: `${Colors.electricBlue}15`, borderColor: Colors.electricBlue },
  filterText: { color: Colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  filterTextActive: { color: Colors.electricBlue },

  sevFilterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  sevChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: Colors.border, borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 6,
  },
  sevDot: { width: 6, height: 6, borderRadius: 3 },
  sevChipText: { fontSize: 9, fontWeight: '800', color: Colors.textMuted, letterSpacing: 1 },

  // Bulk actions
  bulkBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.backgroundCard, borderWidth: 2, borderColor: Colors.electricBlue,
    borderRadius: 8, padding: 10, marginBottom: 12,
  },
  bulkCount: { fontSize: 10, color: Colors.electricBlue, fontWeight: '800', letterSpacing: 1, flex: 1 },
  bulkBtn: { borderWidth: 1, borderColor: Colors.border, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 4 },
  bulkBtnText: { fontSize: 10, color: Colors.warningAmber, fontWeight: '800', letterSpacing: 1 },

  // Alert card
  alertCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 14, flexDirection: 'row',
    alignItems: 'center', gap: 10, marginBottom: 8,
  },
  alertCardSelected: { borderColor: Colors.electricBlue, backgroundColor: `${Colors.electricBlue}08` },
  sevBarLeft: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  alertCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  severityBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2 },
  severityText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  statusBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  statusText: { fontSize: 8, fontWeight: '800', letterSpacing: 0.5 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 2 },
  alertDesc: { fontSize: 12, color: Colors.textMuted, lineHeight: 16, marginBottom: 6 },
  alertFooter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  alertSite: { fontSize: 10, color: Colors.textDisabled, fontWeight: '600' },
  alertCve: {
    fontSize: 9, color: Colors.electricBlue, fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  alertDate: { fontSize: 10, color: Colors.textDisabled },

  // Empty
  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: Colors.textPrimary, marginTop: 12, letterSpacing: 2 },
  emptySubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  retryBtn: { marginTop: 12, borderWidth: 2, borderColor: Colors.danger, borderRadius: 6, paddingHorizontal: 20, paddingVertical: 8 },
  retryText: { color: Colors.danger, fontWeight: '800', letterSpacing: 2, fontSize: 11 },

  // Pagination
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 16 },
  pageBtn: {
    borderWidth: 1, borderColor: Colors.electricBlue, borderRadius: 6,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  pageBtnDisabled: { opacity: 0.3 },
  pageBtnText: { color: Colors.electricBlue, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  pageInfo: {
    color: Colors.textMuted, fontSize: 12, fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
