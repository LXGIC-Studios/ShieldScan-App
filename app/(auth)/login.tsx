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
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={s.logoRow}>
          <Shield size={24} color={Colors.primary} />
          <Text style={s.logoText}>Shield Scan</Text>
        </View>

        {/* Heading */}
        <Text style={s.heading}>Welcome back</Text>
        <Text style={s.subheading}>Sign in to your account</Text>

        {/* OAuth */}
        <View style={{ marginTop: 44 }}>
          <TouchableOpacity style={s.oauthBtn} activeOpacity={0.7}>
            <Text style={s.oauthText}>Continue with Google</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.oauthBtn, { marginTop: 16 }]} activeOpacity={0.7}>
            <Text style={s.oauthText}>Continue with GitHub</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={s.divider}>
          <View style={s.dividerLine} />
          <Text style={s.dividerText}>OR</Text>
          <View style={s.dividerLine} />
        </View>

        {/* Error */}
        {error ? (
          <View style={s.errorBox}>
            <Text style={s.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Email */}
        <Text style={s.label}>Email</Text>
        <TextInput
          style={s.input}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor={Colors.mutedForeground}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Password */}
        <View style={s.passwordLabelRow}>
          <Text style={s.label}>Password</Text>
          <TouchableOpacity><Text style={s.forgot}>Forgot?</Text></TouchableOpacity>
        </View>
        <View>
          <TextInput
            style={[s.input, { paddingRight: 48 }]}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor={Colors.mutedForeground}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={20} color={Colors.mutedForeground} /> : <Eye size={20} color={Colors.mutedForeground} />}
          </TouchableOpacity>
        </View>

        {/* Sign In */}
        <TouchableOpacity
          style={[s.primaryBtn, loading && { opacity: 0.4 }]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? <ActivityIndicator color={Colors.primaryForeground} /> : <Text style={s.primaryBtnText}>Sign in</Text>}
        </TouchableOpacity>

        {/* Footer */}
        <Text style={s.footerText}>
          Don't have an account?{' '}
          <Text style={s.footerLink} onPress={() => router.push('/(auth)/signup')}>Sign up</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 26, maxWidth: 480, alignSelf: 'center', width: '100%' },

  logoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 36 },
  logoText: { fontSize: 22, fontWeight: '600', color: Colors.foreground },

  heading: { fontSize: 36, fontWeight: '700', color: Colors.foreground },
  subheading: { fontSize: 15, color: Colors.mutedForeground, marginTop: 6 },

  oauthBtn: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: 0,
    height: 52, alignItems: 'center', justifyContent: 'center',
  },
  oauthText: { color: Colors.foreground, fontSize: 15 },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 32 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { color: Colors.mutedForeground, fontSize: 12, marginHorizontal: 12 },

  errorBox: {
    backgroundColor: 'rgba(255,0,60,0.08)', borderWidth: 1,
    borderColor: 'rgba(255,0,60,0.2)', borderRadius: 0, padding: 12, marginBottom: 16,
  },
  errorText: { color: Colors.destructive, fontSize: 14, textAlign: 'center' },

  label: { fontSize: 14, fontWeight: '500', color: Colors.foreground, marginBottom: 8 },
  passwordLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 8 },
  forgot: { fontSize: 14, color: Colors.mutedForeground },

  input: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: 0,
    color: Colors.foreground, fontSize: 15, paddingHorizontal: 16,
    height: 52, backgroundColor: Colors.background, marginBottom: 0,
  },

  eyeBtn: { position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' },

  primaryBtn: {
    backgroundColor: Colors.primary, borderRadius: 0, height: 52,
    alignItems: 'center', justifyContent: 'center', marginTop: 32,
  },
  primaryBtnText: { color: Colors.primaryForeground, fontSize: 16, fontWeight: '600' },

  footerText: { color: Colors.mutedForeground, fontSize: 14, textAlign: 'center', marginTop: 28 },
  footerLink: { color: Colors.foreground, fontWeight: '600' },
});
