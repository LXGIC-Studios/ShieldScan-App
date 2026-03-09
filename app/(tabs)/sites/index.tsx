import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, TextInput, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Search, Plus, Grid3X3, List, ChevronRight, ShieldCheck, AlertTriangle, Globe,
} from 'lucide-react-native';
import { Colors, getScoreColor, getScoreGrade } from '../../../constants/theme';
import { getSites, triggerScan } from '../../../lib/api';

interface Site {
  id: string;
  name: string;
  url: string;
  security_score: number;
  last_scan_at: string;
  status: string;
  is_verified: boolean;
  active_alert_count: number;
}

export default function SitesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(false);

  const fetchSites = useCallback(async () => {
    try {
      setError(false);
      const res = await getSites({ page, limit: 20, search: search || undefined });
      const d = res.data;
      // API returns {data: [...sites], meta: {total}} 
      const sitesList = d?.data || d?.sites || d || [];
      setSites(Array.isArray(sitesList) ? sitesList : []);
      if (d?.meta?.total) {
        setTotalPages(Math.ceil(d.meta.total / 20) || 1);
      } else if (d?.pagination) {
        setTotalPages(d.pagination.total_pages || 1);
      }
    } catch {
      setError(true);
    }
    setLoading(false);
  }, [page, search]);

  React.useEffect(() => { fetchSites(); }, [fetchSites]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSites();
    setRefreshing(false);
  };

  const handleScan = async (siteId: string) => {
    try {
      await triggerScan(siteId);
    } catch {}
  };

  const filtered = sites;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>NETWORK</Text>
          <Text style={styles.title}>SITES</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/(tabs)/sites/new' as never)}
          activeOpacity={0.7}
        >
          <Plus size={18} color="#000" />
          <Text style={styles.addButtonText}>ADD SITE</Text>
        </TouchableOpacity>
      </View>

      {/* Search + View Toggle */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={16} color={Colors.muted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={(t) => { setSearch(t); setPage(1); }}
            placeholder="Search sites..."
            placeholderTextColor={Colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.viewBtn, viewMode === 'list' && styles.viewBtnActive]}
            onPress={() => setViewMode('list')}
          >
            <List size={16} color={viewMode === 'list' ? Colors.primary : Colors.muted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewBtn, viewMode === 'grid' && styles.viewBtnActive]}
            onPress={() => setViewMode('grid')}
          >
            <Grid3X3 size={16} color={viewMode === 'grid' ? Colors.primary : Colors.muted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: 60 }} />
      ) : error ? (
        <View style={styles.emptyCard}>
          <AlertTriangle size={32} color={Colors.destructive} />
          <Text style={styles.emptyTitle}>LOAD FAILED</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryText}>RETRY</Text>
          </TouchableOpacity>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.emptyCard}>
          <Globe size={32} color={Colors.muted} />
          <Text style={styles.emptyTitle}>NO SITES DETECTED</Text>
          <Text style={styles.emptySubtitle}>Add your first website to start monitoring</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.push('/(tabs)/sites/new' as never)}
          >
            <Plus size={16} color="#000" />
            <Text style={styles.emptyBtnText}>ADD FIRST SITE</Text>
          </TouchableOpacity>
        </View>
      ) : viewMode === 'list' ? (
        filtered.map(site => (
          <TouchableOpacity
            key={site.id}
            style={styles.siteCard}
            onPress={() => router.push(`/(tabs)/sites/${site.id}` as never)}
            activeOpacity={0.7}
          >
            <View style={styles.siteCardTop}>
              <View style={[styles.scoreCircle, {
                borderColor: getScoreColor(site.security_score || 0),
                shadowColor: getScoreColor(site.security_score || 0),
              }]}>
                <Text style={[styles.scoreValue, { color: getScoreColor(site.security_score || 0) }]}>
                  {site.security_score || '--'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.siteNameRow}>
                  <Text style={styles.siteName} numberOfLines={1}>{site.name}</Text>
                  {site.is_verified && (
                    <ShieldCheck size={14} color={Colors.primary} />
                  )}
                </View>
                <Text style={styles.siteUrl} numberOfLines={1}>{site.url}</Text>
                {site.last_scan_at && (
                  <Text style={styles.lastScan}>
                    Last scan: {new Date(site.last_scan_at).toLocaleDateString()}
                  </Text>
                )}
              </View>
              <ChevronRight size={16} color={Colors.muted} />
            </View>
            <View style={styles.siteCardBottom}>
              <TouchableOpacity
                style={styles.scanBtn}
                onPress={(e) => { e.stopPropagation?.(); handleScan(site.id); }}
              >
                <Text style={styles.scanBtnText}>► SCAN</Text>
              </TouchableOpacity>
              {(site.active_alert_count || 0) > 0 && (
                <View style={styles.alertCountBadge}>
                  <Text style={styles.alertCountText}>{site.active_alert_count} ALERTS</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))
      ) : (
        <View style={styles.gridWrap}>
          {filtered.map(site => (
            <TouchableOpacity
              key={site.id}
              style={styles.gridCard}
              onPress={() => router.push(`/(tabs)/sites/${site.id}` as never)}
              activeOpacity={0.7}
            >
              <View style={[styles.gridScoreCircle, {
                borderColor: getScoreColor(site.security_score || 0),
              }]}>
                <Text style={[styles.gridScoreText, { color: getScoreColor(site.security_score || 0) }]}>
                  {site.security_score || '--'}
                </Text>
                <Text style={[styles.gridGradeText, { color: getScoreColor(site.security_score || 0) }]}>
                  {site.security_score ? getScoreGrade(site.security_score) : ''}
                </Text>
              </View>
              <Text style={styles.gridName} numberOfLines={1}>{site.name}</Text>
              <Text style={styles.gridUrl} numberOfLines={1}>{site.url}</Text>
              {site.is_verified && (
                <View style={styles.verifiedBadge}>
                  <ShieldCheck size={10} color={Colors.primary} />
                  <Text style={styles.verifiedText}>VERIFIED</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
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
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  headerLabel: { fontSize: 10, color: Colors.primary, letterSpacing: 3, fontWeight: '700' },
  title: { fontSize: 32, fontWeight: '900', color: Colors.foreground, letterSpacing: 2 },
  addButton: {
    backgroundColor: Colors.primary, borderRadius: 0, flexDirection: 'row',
    alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10,
  },
  addButtonText: { color: '#000', fontWeight: '900', fontSize: 12, letterSpacing: 1 },

  // Search
  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.background, borderWidth: 2, borderColor: Colors.border,
    borderRadius: 0, paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1, color: Colors.foreground, fontSize: 14, paddingVertical: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  viewToggle: { flexDirection: 'row', backgroundColor: Colors.background, borderRadius: 0, borderWidth: 2, borderColor: Colors.border },
  viewBtn: { padding: 12 },
  viewBtnActive: { backgroundColor: `${Colors.primary}15` },

  // Site card list
  siteCard: {
    backgroundColor: Colors.background, borderRadius: 0, borderWidth: 2,
    borderColor: Colors.border, padding: 16, marginBottom: 10,
  },
  siteCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scoreCircle: {
    width: 52, height: 52, borderRadius: 26, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 8,
  },
  scoreValue: { fontSize: 18, fontWeight: '900', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  siteNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  siteName: { fontSize: 15, fontWeight: '700', color: Colors.foreground },
  siteUrl: { fontSize: 11, color: Colors.muted, marginTop: 2, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  lastScan: { fontSize: 10, color: Colors.muted, marginTop: 3 },
  siteCardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  scanBtn: {
    backgroundColor: `${Colors.primary}15`, borderWidth: 2,
    borderColor: `${Colors.primary}40`, borderRadius: 0,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  scanBtnText: { color: Colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  alertCountBadge: { backgroundColor: `${Colors.destructive}15`, borderRadius: 0, paddingHorizontal: 10, paddingVertical: 4 },
  alertCountText: { color: Colors.destructive, fontSize: 10, fontWeight: '800', letterSpacing: 1 },

  // Grid
  gridWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridCard: {
    width: '48%' as unknown as number, flexGrow: 1, flexBasis: '47%',
    backgroundColor: Colors.background, borderRadius: 0, borderWidth: 2,
    borderColor: Colors.border, padding: 16, alignItems: 'center',
  },
  gridScoreCircle: {
    width: 64, height: 64, borderRadius: 32, borderWidth: 3,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  gridScoreText: { fontSize: 20, fontWeight: '900', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  gridGradeText: { fontSize: 10, fontWeight: '700' },
  gridName: { fontSize: 13, fontWeight: '700', color: Colors.foreground, textAlign: 'center' },
  gridUrl: { fontSize: 10, color: Colors.muted, marginTop: 2, textAlign: 'center' },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8,
    backgroundColor: `${Colors.primary}15`, borderRadius: 0,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  verifiedText: { fontSize: 9, color: Colors.primary, fontWeight: '800', letterSpacing: 1 },

  // Pagination
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 16 },
  pageBtn: {
    borderWidth: 2, borderColor: Colors.primary, borderRadius: 0,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  pageBtnDisabled: { opacity: 0.3 },
  pageBtnText: { color: Colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  pageInfo: { color: Colors.muted, fontSize: 12, fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },

  // Empty
  emptyCard: {
    backgroundColor: Colors.background, borderRadius: 0, borderWidth: 2,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: Colors.foreground, marginTop: 12, letterSpacing: 2 },
  emptySubtitle: { fontSize: 12, color: Colors.muted, textAlign: 'center', marginTop: 4 },
  emptyButton: {
    backgroundColor: Colors.primary, borderRadius: 0, flexDirection: 'row',
    alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingVertical: 12, marginTop: 16,
  },
  emptyBtnText: { color: '#000', fontWeight: '900', fontSize: 12, letterSpacing: 1 },
  retryBtn: { marginTop: 12, borderWidth: 2, borderColor: Colors.destructive, borderRadius: 0, paddingHorizontal: 20, paddingVertical: 8 },
  retryText: { color: Colors.destructive, fontWeight: '800', letterSpacing: 2, fontSize: 11 },
});
