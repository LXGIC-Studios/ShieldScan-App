import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView,
  Platform, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shield, Lock, Mail } from 'lucide-react-native';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../lib/auth';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) { setError('All fields required'); return; }
    setError('');
    setLoading(true);
    const { error: err } = await signIn(email, password);
    if (err) { setError(err); setLoading(false); }
    else { router.replace('/(tabs)'); }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.shieldIcon}>
            <Shield size={40} color={Colors.electricBlue} />
          </View>
          <Text style={styles.logo}>SHIELD SCAN</Text>
          <Text style={styles.subtitle}>CYBERSECURITY MONITORING</Text>
          <View style={styles.scanline} />
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>ACCESS TERMINAL</Text>
          <Text style={styles.cardSubtitle}>Authenticate to continue</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>▲ {error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>EMAIL</Text>
            <View style={styles.inputWrap}>
              <Mail size={16} color={Colors.textMuted} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@company.com"
                placeholderTextColor={Colors.textDisabled}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Lock size={16} color={Colors.textMuted} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                placeholderTextColor={Colors.textDisabled}
                secureTextEntry
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.signInButton, loading && { opacity: 0.5 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.7}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.signInButtonText}>► AUTHENTICATE</Text>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity style={styles.signUpButton} onPress={() => router.push('/(auth)/signup')} activeOpacity={0.7}>
            <Text style={styles.signUpButtonText}>CREATE ACCOUNT</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>LXGIC STUDIOS</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24 },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  shieldIcon: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: `${Colors.electricBlue}10`, borderWidth: 2,
    borderColor: `${Colors.electricBlue}30`, alignItems: 'center',
    justifyContent: 'center', marginBottom: 16,
    shadowColor: Colors.electricBlue, shadowOpacity: 0.4, shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  logo: {
    fontSize: 28, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 4,
    textShadowColor: `${Colors.electricBlue}60`, textShadowRadius: 12,
  },
  subtitle: { fontSize: 10, color: Colors.textMuted, marginTop: 4, letterSpacing: 3, fontWeight: '700' },
  scanline: {
    width: 120, height: 2, backgroundColor: Colors.electricBlue,
    marginTop: 12, opacity: 0.4, borderRadius: 1,
  },
  card: {
    backgroundColor: Colors.backgroundCard, borderWidth: 2,
    borderColor: Colors.border, borderRadius: 16, padding: 28,
    maxWidth: 500, alignSelf: 'center', width: '100%',
  },
  cardTitle: { fontSize: 18, fontWeight: '900', color: Colors.textPrimary, textAlign: 'center', letterSpacing: 2 },
  cardSubtitle: { fontSize: 12, color: Colors.textMuted, textAlign: 'center', marginBottom: 24 },
  errorBox: {
    backgroundColor: `${Colors.danger}10`, borderWidth: 1,
    borderColor: `${Colors.danger}40`, borderRadius: 8, padding: 12, marginBottom: 16,
  },
  errorText: { fontSize: 12, color: Colors.danger, textAlign: 'center', fontWeight: '700' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 10, fontWeight: '800', color: Colors.textMuted, marginBottom: 6, letterSpacing: 2 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.backgroundInput, borderWidth: 2,
    borderColor: Colors.border, borderRadius: 10, paddingHorizontal: 14,
  },
  input: {
    flex: 1, color: Colors.textPrimary, fontSize: 15, paddingVertical: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  signInButton: {
    backgroundColor: Colors.acidGreen, borderRadius: 10,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  signInButtonText: { color: '#000', fontSize: 14, fontWeight: '900', letterSpacing: 2 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { fontSize: 10, color: Colors.textDisabled, marginHorizontal: 16, fontWeight: '800', letterSpacing: 2 },
  signUpButton: {
    borderWidth: 2, borderColor: Colors.borderLight, borderRadius: 10,
    paddingVertical: 14, alignItems: 'center',
  },
  signUpButtonText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '800', letterSpacing: 2 },
  footer: { fontSize: 10, color: Colors.textDisabled, textAlign: 'center', marginTop: 24, letterSpacing: 3, fontWeight: '700' },
});
