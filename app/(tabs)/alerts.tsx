import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, getSeverityColor } from '../../constants/theme';
import { getAlerts, dismissAlert } from '../../lib/api';

interface AlertItem {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  site_name: string;
  category: string;
  created_at: string;
}

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  const fetchAlerts = useCallback(async () => {
    try {
      const params: any = {};
      if (filter !== 'all') params.severity = filter;
      const res = await getAlerts(params);
      setAlerts(res.data?.alerts || res.data || []);
    } catch (e) {}
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAlerts();
    setRefreshing(false);
  };

  const handleDismiss = async (id: string) => {
    try {
      await dismissAlert(id);
      setAlerts(prev => prev.filter(a => a.id !== id));
    } catch (e) {}
  };

  const filters = ['all', 'critical', 'high', 'medium', 'low'];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <Text style={styles.title}>Alerts</Text>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : alerts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>✅</Text>
          <Text style={styles.emptyTitle}>All clear</Text>
          <Text style={styles.emptySubtitle}>No active alerts for your sites</Text>
        </View>
      ) : (
        alerts.map(alert => (
          <View key={alert.id} style={styles.alertCard}>
            <View style={styles.alertHeader}>
              <View style={[styles.severityBadge, { backgroundColor: `${getSeverityColor(alert.severity)}20`, borderColor: `${getSeverityColor(alert.severity)}40` }]}>
                <Text style={[styles.severityText, { color: getSeverityColor(alert.severity) }]}>
                  {alert.severity.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.alertDate}>{new Date(alert.created_at).toLocaleDateString()}</Text>
            </View>
            <Text style={styles.alertTitle}>{alert.title}</Text>
            {alert.description && (
              <Text style={styles.alertDesc} numberOfLines={2}>{alert.description}</Text>
            )}
            <View style={styles.alertFooter}>
              <Text style={styles.alertSite}>{alert.site_name}</Text>
              <TouchableOpacity onPress={() => handleDismiss(alert.id)}>
                <Text style={styles.dismissText}>Dismiss</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  title: { fontSize: 28, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
  filterRow: { flexDirection: 'row', marginBottom: 20 },
  filterChip: {
    backgroundColor: Colors.backgroundCard, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { color: Colors.textMuted, fontSize: 13, fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  emptySubtitle: { fontSize: 14, color: Colors.textMuted },
  alertCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 16, marginBottom: 10,
  },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  severityBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  severityText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  alertDate: { fontSize: 12, color: Colors.textDisabled },
  alertTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  alertDesc: { fontSize: 13, color: Colors.textMuted, lineHeight: 18, marginBottom: 10 },
  alertFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alertSite: { fontSize: 12, color: Colors.textDisabled },
  dismissText: { color: Colors.primary, fontSize: 13, fontWeight: '600' },
});
