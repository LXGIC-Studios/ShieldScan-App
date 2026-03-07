import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView,
  Platform, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../lib/auth';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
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
        {/* Header - matches web: "Welcome back" + "Sign in to your account" */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>
        </View>

        {/* OAuth buttons */}
        <View style={styles.oauthRow}>
          <TouchableOpacity style={styles.oauthButton} activeOpacity={0.7}>
            <Text style={styles.oauthText}>Continue with Google</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.oauthButton} activeOpacity={0.7}>
            <Text style={styles.oauthText}>Continue with GitHub</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Error */}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Email */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@company.com"
            placeholderTextColor={Colors.mutedForeground}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Password */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Password</Text>
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor={Colors.mutedForeground}
            secureTextEntry={!showPassword}
          />
        </View>

        {/* Sign In Button - acid mint */}
        <TouchableOpacity
          style={[styles.signInButton, loading && { opacity: 0.5 }]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={Colors.primaryForeground} />
          ) : (
            <Text style={styles.signInText}>Sign in</Text>
          )}
        </TouchableOpacity>

        {/* Sign up link */}
        <View style={styles.signUpRow}>
          <Text style={styles.signUpLabel}>Don't have an account?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
            <Text style={styles.signUpLink}> Create one</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, maxWidth: 440, alignSelf: 'center', width: '100%' },
  header: { marginBottom: 40 },
  title: { fontSize: 36, fontWeight: '900', color: '#ffffff', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: '#606060', marginTop: 8 },

  oauthRow: { gap: 12, marginBottom: 24 },
  oauthButton: {
    backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 0, paddingVertical: 14, alignItems: 'center',
  },
  oauthText: { color: Colors.foreground, fontSize: 14, fontWeight: '500' },

  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: '#404040', fontSize: 12, fontWeight: '600', marginHorizontal: 16, letterSpacing: 1 },

  errorBox: {
    backgroundColor: 'rgba(255, 0, 60, 0.08)', borderWidth: 1,
    borderColor: 'rgba(255, 0, 60, 0.2)', borderRadius: 0, padding: 12, marginBottom: 16,
  },
  errorText: { color: Colors.destructive, fontSize: 14, textAlign: 'center' },

  inputGroup: { marginBottom: 20 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '500', color: Colors.foreground, marginBottom: 8 },
  toggleText: { fontSize: 13, color: Colors.primary },
  input: {
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 0, color: Colors.foreground, fontSize: 15,
    paddingHorizontal: 14, paddingVertical: 12, minHeight: 48,
  },

  signInButton: {
    backgroundColor: Colors.primary, borderRadius: 0,
    paddingVertical: 14, alignItems: 'center', marginTop: 4,
  },
  signInText: { color: Colors.primaryForeground, fontSize: 15, fontWeight: '700' },

  signUpRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  signUpLabel: { color: '#606060', fontSize: 14 },
  signUpLink: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
});
