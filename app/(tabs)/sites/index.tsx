import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, TextInput, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, getScoreColor, getScoreGrade } from '../../../constants/theme';
import { getSites, createSite, triggerScan } from '../../../lib/api';

interface Site {
  id: string;
  name: string;
  url: string;
  security_score: number;
  last_scan_at: string;
  status: string;
  active_alert_count: number;
}

export default function SitesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchSites = useCallback(async () => {
    try {
      const res = await getSites();
      setSites(res.data?.sites || res.data || []);
    } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchSites(); }, [fetchSites]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSites();
    setRefreshing(false);
  };

  const handleAddSite = async () => {
    if (!newUrl) return;
    setAdding(true);
    try {
      await createSite({ url: newUrl, name: newName || newUrl });
      setNewUrl('');
      setNewName('');
      setShowAdd(false);
      await fetchSites();
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to add site');
    }
    setAdding(false);
  };

  const handleScan = async (siteId: string) => {
    try {
      await triggerScan(siteId);
      Alert.alert('Scan Started', 'Your security scan is running. Results will appear shortly.');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to start scan');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Sites</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowAdd(!showAdd)} activeOpacity={0.8}>
          <Text style={styles.addButtonText}>{showAdd ? 'Cancel' : '+ Add Site'}</Text>
        </TouchableOpacity>
      </View>

      {showAdd && (
        <View style={styles.addForm}>
          <TextInput style={styles.input} value={newUrl} onChangeText={setNewUrl}
            placeholder="https://example.com" placeholderTextColor={Colors.textDisabled}
            autoCapitalize="none" autoCorrect={false} keyboardType="url" />
          <TextInput style={styles.input} value={newName} onChangeText={setNewName}
            placeholder="Site name (optional)" placeholderTextColor={Colors.textDisabled} />
          <TouchableOpacity style={[styles.submitButton, adding && { opacity: 0.6 }]}
            onPress={handleAddSite} disabled={adding}>
            {adding ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Add Site</Text>}
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : sites.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🌐</Text>
          <Text style={styles.emptyTitle}>No sites monitored</Text>
          <Text style={styles.emptySubtitle}>Add your first website to start scanning for vulnerabilities</Text>
          <TouchableOpacity style={styles.emptyButton} onPress={() => setShowAdd(true)}>
            <Text style={styles.emptyButtonText}>+ Add Your First Site</Text>
          </TouchableOpacity>
        </View>
      ) : (
        sites.map(site => (
          <TouchableOpacity
            key={site.id}
            style={styles.siteCard}
            onPress={() => router.push(`/(tabs)/sites/${site.id}` as any)}
            activeOpacity={0.7}
          >
            <View style={styles.siteTop}>
              <View style={[styles.scoreCircle, { borderColor: getScoreColor(site.security_score || 0) }]}>
                <Text style={[styles.scoreValue, { color: getScoreColor(site.security_score || 0) }]}>
                  {site.security_score || '--'}
                </Text>
                <Text style={[styles.scoreGrade, { color: getScoreColor(site.security_score || 0) }]}>
                  {site.security_score ? getScoreGrade(site.security_score) : ''}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.siteName}>{site.name}</Text>
                <Text style={styles.siteUrl}>{site.url}</Text>
                {site.last_scan_at && (
                  <Text style={styles.lastScan}>Last scan: {new Date(site.last_scan_at).toLocaleDateString()}</Text>
                )}
              </View>
            </View>
            <View style={styles.siteActions}>
              <TouchableOpacity style={styles.scanBtn} onPress={() => handleScan(site.id)}>
                <Text style={styles.scanBtnText}>Scan Now</Text>
              </TouchableOpacity>
              {(site.active_alert_count || 0) > 0 && (
                <View style={styles.alertBadge}>
                  <Text style={styles.alertBadgeText}>{site.active_alert_count} alerts</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.textPrimary },
  addButton: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  addForm: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 16, marginBottom: 20, gap: 12,
  },
  input: {
    backgroundColor: Colors.backgroundInput, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 10, color: Colors.textPrimary, fontSize: 16, paddingHorizontal: 16, paddingVertical: 12,
  },
  submitButton: { backgroundColor: Colors.accent, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', marginBottom: 20 },
  emptyButton: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  emptyButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  siteCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, padding: 16, marginBottom: 10,
  },
  siteTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  scoreCircle: {
    width: 56, height: 56, borderRadius: 28, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  scoreValue: { fontSize: 18, fontWeight: '700' },
  scoreGrade: { fontSize: 10, fontWeight: '600' },
  siteName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  siteUrl: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  lastScan: { fontSize: 11, color: Colors.textDisabled, marginTop: 4 },
  siteActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  scanBtn: {
    backgroundColor: `${Colors.primary}20`, borderWidth: 1, borderColor: `${Colors.primary}40`,
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8,
  },
  scanBtnText: { color: Colors.primary, fontSize: 13, fontWeight: '600' },
  alertBadge: { backgroundColor: `${Colors.danger}20`, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  alertBadgeText: { color: Colors.danger, fontSize: 12, fontWeight: '600' },
});
