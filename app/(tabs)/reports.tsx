import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, Platform, Alert, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  FileText, Download, Plus, AlertTriangle, Calendar, Globe, Loader,
} from 'lucide-react-native';
import { Colors, formatDate } from '../../constants/theme';
import { getReports, generateReport, getSites } from '../../lib/api';

interface Report {
  id: string;
  site_id: string;
  site_name: string;
  generated_at: string;
  download_url: string;
  status: 'generating' | 'ready' | 'failed';
  format: string;
}

interface Site {
  id: string;
  name: string;
}

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const [reports, setReports] = useState<Report[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError(false);
      const [reportsRes, sitesRes] = await Promise.allSettled([
        getReports(),
        getSites(),
      ]);
      if (reportsRes.status === 'fulfilled') {
        const d = reportsRes.value.data;
        setReports(d?.data || d || []);
      }
      if (sitesRes.status === 'fulfilled') {
        const d = sitesRes.value.data;
        setSites(d?.data || d?.sites || d || []);
      }
    } catch {
      setError(true);
    }
    setLoading(false);
  }, []);

  React.useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleGenerate = () => {
    if (sites.length === 0) {
      Alert.alert('NO SITES', 'Add a site first to generate reports.');
      return;
    }
    const options = sites.map(s => s.name);
    Alert.alert('SELECT SITE', 'Choose a site for the report', [
      ...options.map((name, i) => ({
        text: name,
        onPress: async () => {
          setGenerating(true);
          try {
            await generateReport(sites[i].id, 'pdf');
            Alert.alert('REPORT QUEUED', 'Your report is being generated.');
            await fetchData();
          } catch {
            Alert.alert('ERROR', 'Failed to generate report.');
          }
          setGenerating(false);
        },
      })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ready': return { color: Colors.acidGreen, borderColor: `${Colors.acidGreen}40` };
      case 'generating': return { color: Colors.warningAmber, borderColor: `${Colors.warningAmber}40` };
      case 'failed': return { color: Colors.danger, borderColor: `${Colors.danger}40` };
      default: return { color: Colors.textMuted, borderColor: Colors.border };
    }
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
        <View>
          <Text style={styles.headerLabel}>INTELLIGENCE</Text>
          <Text style={styles.title}>REPORTS</Text>
        </View>
        <TouchableOpacity
          style={[styles.genButton, generating && { opacity: 0.5 }]}
          onPress={handleGenerate}
          disabled={generating}
          activeOpacity={0.7}
        >
          {generating ? (
            <ActivityIndicator color="#000" size="small" />
          ) : (
            <>
              <Plus size={16} color="#000" />
              <Text style={styles.genButtonText}>GENERATE</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={Colors.electricBlue} size="large" style={{ marginTop: 60 }} />
      ) : error ? (
        <View style={styles.emptyCard}>
          <AlertTriangle size={32} color={Colors.danger} />
          <Text style={styles.emptyTitle}>LOAD FAILED</Text>
        </View>
      ) : reports.length === 0 ? (
        <View style={styles.emptyCard}>
          <FileText size={32} color={Colors.textDisabled} />
          <Text style={styles.emptyTitle}>NO REPORTS</Text>
          <Text style={styles.emptySubtitle}>Generate your first security report</Text>
        </View>
      ) : (
        reports.map(report => {
          const statusStyle = getStatusStyle(report.status);
          return (
            <View key={report.id} style={styles.reportCard}>
              <View style={styles.reportLeft}>
                <View style={[styles.reportIcon, { backgroundColor: `${Colors.electricBlue}15` }]}>
                  <FileText size={20} color={Colors.electricBlue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.reportName}>{report.site_name} - Security Report</Text>
                  <View style={styles.reportMeta}>
                    <Calendar size={10} color={Colors.textDisabled} />
                    <Text style={styles.reportDate}>{formatDate(report.generated_at)}</Text>
                    <Globe size={10} color={Colors.textDisabled} />
                    <Text style={styles.reportDate}>{report.site_name}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.reportActions}>
                <View style={[styles.statusBadge, { borderColor: statusStyle.borderColor }]}>
                  {report.status === 'generating' && <Loader size={10} color={statusStyle.color} />}
                  <Text style={[styles.statusText, { color: statusStyle.color }]}>
                    {report.status.toUpperCase()}
                  </Text>
                </View>
                {report.status === 'ready' && report.download_url && (
                  <TouchableOpacity
                    style={styles.downloadBtn}
                    onPress={() => Linking.openURL(report.download_url)}
                  >
                    <Download size={14} color={Colors.electricBlue} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  headerLabel: { fontSize: 10, color: Colors.acidGreen, letterSpacing: 3, fontWeight: '700' },
  title: { fontSize: 32, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 2 },
  genButton: {
    backgroundColor: Colors.acidGreen, borderRadius: 8, flexDirection: 'row',
    alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10,
  },
  genButtonText: { color: '#000', fontWeight: '900', fontSize: 12, letterSpacing: 1 },

  reportCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 14, marginBottom: 10,
  },
  reportLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  reportIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  reportName: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  reportMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  reportDate: { fontSize: 10, color: Colors.textDisabled, marginRight: 8 },
  reportActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3,
  },
  statusText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  downloadBtn: {
    borderWidth: 1, borderColor: `${Colors.electricBlue}40`, borderRadius: 6,
    padding: 8,
  },

  emptyCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, padding: 40, alignItems: 'center', marginTop: 20,
  },
  emptyTitle: { fontSize: 14, fontWeight: '900', color: Colors.textPrimary, marginTop: 12, letterSpacing: 2 },
  emptySubtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
});
