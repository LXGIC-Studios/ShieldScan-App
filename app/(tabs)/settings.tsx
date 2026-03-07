import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  User, CreditCard, Users, Key, Bell, Shield, ExternalLink, LogOut, ChevronRight,
} from 'lucide-react-native';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../lib/auth';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert('SIGN OUT', 'Terminate current session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const sections = [
    {
      title: 'ACCOUNT',
      items: [
        { label: 'Email', value: user?.email || '', icon: <User size={18} color={Colors.electricBlue} />, action: null },
        { label: 'Billing & Subscription', value: '', icon: <CreditCard size={18} color={Colors.acidGreen} />, action: () => router.push('/settings/billing' as never) },
        { label: 'Team Management', value: '', icon: <Users size={18} color={Colors.hotPink} />, action: () => router.push('/settings/team' as never) },
        { label: 'API Keys', value: '', icon: <Key size={18} color={Colors.warningAmber} />, action: () => router.push('/settings/api-keys' as never) },
      ],
    },
    {
      title: 'NOTIFICATIONS',
      items: [
        { label: 'Alert Preferences', value: '', icon: <Bell size={18} color={Colors.electricBlue} />, action: null },
        { label: 'Integrations', value: 'Slack, Discord, Webhook', icon: <Shield size={18} color={Colors.acidGreen} />, action: () => router.push('/(tabs)/sites' as never) },
      ],
    },
    {
      title: 'SYSTEM',
      items: [
        { label: 'Version', value: '1.0.0', icon: null, action: null },
        { label: 'Terms of Service', value: '', icon: <ExternalLink size={14} color={Colors.textMuted} />, action: () => Linking.openURL('https://shieldscan.io/terms') },
        { label: 'Privacy Policy', value: '', icon: <ExternalLink size={14} color={Colors.textMuted} />, action: () => Linking.openURL('https://shieldscan.io/privacy') },
      ],
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
    >
      <Text style={styles.headerLabel}>SYSTEM</Text>
      <Text style={styles.title}>SETTINGS</Text>

      {sections.map(section => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionCard}>
            {section.items.map((item, i) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.row, i < section.items.length - 1 && styles.rowBorder]}
                onPress={item.action || undefined}
                disabled={!item.action}
                activeOpacity={item.action ? 0.7 : 1}
              >
                <View style={styles.rowLeft}>
                  {item.icon}
                  <Text style={styles.rowLabel}>{item.label}</Text>
                </View>
                <View style={styles.rowRight}>
                  {item.value ? <Text style={styles.rowValue}>{item.value}</Text> : null}
                  {item.action && <ChevronRight size={14} color={Colors.textDisabled} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.7}>
        <LogOut size={18} color={Colors.danger} />
        <Text style={styles.signOutText}>SIGN OUT</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>SHIELD SCAN BY LXGIC STUDIOS</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  headerLabel: { fontSize: 10, color: Colors.warningAmber, letterSpacing: 3, fontWeight: '700' },
  title: { fontSize: 32, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 2, marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 10, fontWeight: '800', color: Colors.textMuted, letterSpacing: 2, marginBottom: 8 },
  sectionCard: {
    backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 2,
    borderColor: Colors.border, overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowLabel: { fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue: { fontSize: 12, color: Colors.textMuted, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  signOutButton: {
    borderWidth: 2, borderColor: Colors.danger, borderRadius: 12,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
    flexDirection: 'row', justifyContent: 'center', gap: 8,
  },
  signOutText: { color: Colors.danger, fontSize: 14, fontWeight: '900', letterSpacing: 2 },
  footer: {
    fontSize: 10, color: Colors.textDisabled, textAlign: 'center',
    marginTop: 24, letterSpacing: 2, fontWeight: '700',
  },
});
