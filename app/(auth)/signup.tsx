import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView,
  Platform, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shield, Lock, Mail, User } from 'lucide-react-native';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../lib/auth';

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    if (!fullName || !email || !password) { setError('All fields required'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setError('');
    setLoading(true);
    const { error: err } = await signUp(email, password, fullName);
    if (err) { setError(err); setLoading(false); }
    else { router.replace('/(tabs)'); }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Shield size={32} color={Colors.primary} />
          <Text style={styles.logo}>SHIELD SCAN</Text>
          <Text style={styles.subtitle}>CREATE YOUR ACCOUNT</Text>
        </View>

        <View style={styles.card}>
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>▲ {error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>FULL NAME</Text>
            <View style={styles.inputWrap}>
              <User size={16} color={Colors.mutedForeground} />
              <TextInput style={styles.input} value={fullName} onChangeText={setFullName}
                placeholder="John Doe" placeholderTextColor={Colors.mutedForeground} autoCapitalize="words" />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>EMAIL</Text>
            <View style={styles.inputWrap}>
              <Mail size={16} color={Colors.mutedForeground} />
              <TextInput style={styles.input} value={email} onChangeText={setEmail}
                placeholder="you@company.com" placeholderTextColor={Colors.mutedForeground}
                keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Lock size={16} color={Colors.mutedForeground} />
              <TextInput style={styles.input} value={password} onChangeText={setPassword}
                placeholder="Min 8 characters" placeholderTextColor={Colors.mutedForeground} secureTextEntry />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.5 }]}
            onPress={handleSignUp}
            disabled={loading}
            activeOpacity={0.7}
          >
            {loading ? <ActivityIndicator color="#000" /> : (
              <Text style={styles.buttonText}>► CREATE ACCOUNT</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkButton} onPress={() => router.back()}>
            <Text style={styles.linkText}>Already have an account? SIGN IN</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24 },
  logoContainer: { alignItems: 'center', marginBottom: 32 },
  logo: { fontSize: 24, fontWeight: '900', color: Colors.foreground, letterSpacing: 4, marginTop: 8 },
  subtitle: { fontSize: 10, color: Colors.mutedForeground, marginTop: 4, letterSpacing: 3, fontWeight: '700' },
  card: {
    backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border,
    borderRadius: 0, padding: 28, maxWidth: 500, alignSelf: 'center', width: '100%',
  },
  errorBox: {
    backgroundColor: `${Colors.destructive}10`, borderWidth: 2, borderColor: `${Colors.destructive}40`,
    borderRadius: 0, padding: 12, marginBottom: 16,
  },
  errorText: { fontSize: 12, color: Colors.destructive, textAlign: 'center', fontWeight: '700' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 10, fontWeight: '800', color: Colors.mutedForeground, marginBottom: 6, letterSpacing: 2 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.input, borderWidth: 2, borderColor: Colors.border,
    borderRadius: 0, paddingHorizontal: 14,
  },
  input: {
    flex: 1, color: Colors.foreground, fontSize: 15, paddingVertical: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  button: { backgroundColor: Colors.primary, borderRadius: 0, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#000', fontSize: 14, fontWeight: '900', letterSpacing: 2 },
  linkButton: { marginTop: 20, alignItems: 'center' },
  linkText: { color: Colors.primary, fontSize: 12, fontWeight: '600' },
});
