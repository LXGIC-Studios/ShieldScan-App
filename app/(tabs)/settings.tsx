import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../lib/auth';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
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
      title: 'Account',
      items: [
        { label: 'Email', value: user?.email || '', action: null },
        { label: 'Manage Subscription', value: '', action: () => Linking.openURL('https://billing.stripe.com') },
      ],
    },
    {
      title: 'Notifications',
      items: [
        { label: 'Alert Preferences', value: '', action: null },
        { label: 'Email Notifications', value: 'Enabled', action: null },
      ],
    },
    {
      title: 'About',
      items: [
        { label: 'Version', value: '1.0.0', action: null },
        { label: 'Terms of Service', value: '', action: () => Linking.openURL('https://shieldscan.io/terms') },
        { label: 'Privacy Policy', value: '', action: () => Linking.openURL('https://shieldscan.io/privacy') },
      ],
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
    >
      <Text style={styles.title}>Settings</Text>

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
                <Text style={styles.rowLabel}>{item.label}</Text>
                <Text style={styles.rowValue}>{item.value}{item.action ? ' ›' : ''}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.8}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>Shield Scan by LXGIC Studios</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  title: { fontSize: 28, fontWeight: '700', color: Colors.textPrimary, marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: Colors.textMuted, letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' },
  sectionCard: { backgroundColor: Colors.backgroundCard, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  rowLabel: { fontSize: 15, color: Colors.textPrimary },
  rowValue: { fontSize: 14, color: Colors.textMuted },
  signOutButton: {
    borderWidth: 1, borderColor: Colors.danger, borderRadius: 12,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  signOutText: { color: Colors.danger, fontSize: 16, fontWeight: '700' },
  footer: { fontSize: 12, color: Colors.textDisabled, textAlign: 'center', marginTop: 24, letterSpacing: 1 },
});
