import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView,
  Platform, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shield, Eye, EyeOff } from 'lucide-react-native';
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
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setError('');
    setLoading(true);
    const { error: err } = await signIn(email, password);
    if (err) { setError(err); setLoading(false); } else { router.replace('/(tabs)'); }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Mint color block header - matches web's left panel */}
        <View style={styles.mintBlock}>
          <View style={styles.mintBrandRow}>
            <Shield size={28} color={Colors.primaryForeground} />
            <Text style={styles.mintBrandText}>Shield Scan</Text>
          </View>
          <Text style={styles.mintTagline}>Protect your{'\n'}websites in{'\n'}real time.</Text>
          <Text style={styles.mintSub}>Vulnerability scanning that never sleeps.</Text>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>
        </View>

        {/* OAuth - border-2, bg-[#0a0a0a], font-bold */}
        <TouchableOpacity style={styles.oauthBtn} activeOpacity={0.7}>
          <Text style={styles.oauthText}>Continue with Google</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.oauthBtn} activeOpacity={0.7}>
          <Text style={styles.oauthText}>Continue with GitHub</Text>
        </TouchableOpacity>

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
        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#303030"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Password */}
        <View style={styles.field}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Password</Text>
            <TouchableOpacity onPress={() => {}}>
              <Text style={styles.forgotText}>Forgot?</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.passwordWrap}>
            <TextInput
              style={[styles.input, { paddingRight: 48 }]}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#303030"
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} color="#404040" /> : <Eye size={18} color="#404040" />}
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign In - bold mint */}
        <TouchableOpacity
          style={[styles.signInBtn, loading && { opacity: 0.4 }]}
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

        {/* Sign up */}
        <Text style={styles.bottomText}>
          Don't have an account?{' '}
          <Text style={styles.bottomLink} onPress={() => router.push('/(auth)/signup')}>Sign up</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, maxWidth: 480, alignSelf: 'center', width: '100%' },

  // Mint color block
  mintBlock: {
    backgroundColor: Colors.primary, padding: 24, marginBottom: 32, marginHorizontal: -24,
  },
  mintBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  mintBrandText: { fontSize: 20, fontWeight: '900', color: Colors.primaryForeground, letterSpacing: 1 },
  mintTagline: { fontSize: 32, fontWeight: '900', color: Colors.primaryForeground, lineHeight: 36 },
  mintSub: { fontSize: 14, color: 'rgba(5,5,5,0.5)', marginTop: 12 },

  header: { marginBottom: 32 },
  title: { fontSize: 40, fontWeight: '900', color: '#ffffff' },
  subtitle: { fontSize: 16, color: '#606060', marginTop: 8 },

  // OAuth - border-2, bg-card, bold text
  oauthBtn: {
    backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border,
    paddingVertical: 16, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 12, marginBottom: 12,
  },
  oauthText: { color: '#a0a0a0', fontSize: 14, fontWeight: '700' },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 32 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: '#404040', fontSize: 11, fontWeight: '700', marginHorizontal: 16, letterSpacing: 3, textTransform: 'uppercase' },

  errorBox: {
    backgroundColor: 'rgba(255,0,60,0.08)', borderWidth: 2,
    borderColor: 'rgba(255,0,60,0.2)', padding: 14, marginBottom: 20,
  },
  errorText: { color: Colors.destructive, fontSize: 13, fontWeight: '600' },

  field: { marginBottom: 24 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '500', color: '#808080', marginBottom: 8 },
  forgotText: { fontSize: 12, color: '#606060' },

  // Inputs - border-2, bg-card, py-4
  input: {
    backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border,
    color: '#ffffff', fontSize: 14, paddingHorizontal: 16, paddingVertical: 16,
  },
  passwordWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' },

  // Sign in button - bg-mint, font-black
  signInBtn: {
    backgroundColor: Colors.primary, paddingVertical: 16,
    alignItems: 'center', marginTop: 8,
  },
  signInText: { color: Colors.primaryForeground, fontSize: 14, fontWeight: '900' },

  bottomText: { color: '#606060', fontSize: 14, textAlign: 'center', marginTop: 40 },
  bottomLink: { color: '#ffffff', fontWeight: '600' },
});
