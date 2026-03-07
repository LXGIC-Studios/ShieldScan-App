import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, ActivityIndicator, Platform, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Globe, Plus } from 'lucide-react-native';
import { Colors } from '../../../constants/theme';
import { createSite } from '../../../lib/api';

export default function NewSiteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!url) { Alert.alert('ERROR', 'URL is required'); return; }
    setAdding(true);
    try {
      await createSite({ url, name: name || url, description: description || undefined });
      Alert.alert('SITE ADDED', 'Your site has been registered for monitoring.');
      router.back();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to add site';
      Alert.alert('ERROR', msg);
    }
    setAdding(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={16} color={Colors.electricBlue} />
        <Text style={styles.backText}>SITES</Text>
      </TouchableOpacity>

      <Text style={styles.title}>ADD NEW SITE</Text>
      <Text style={styles.subtitle}>Register a website for security monitoring</Text>

      <View style={styles.card}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>WEBSITE URL</Text>
          <View style={styles.inputWrap}>
            <Globe size={16} color={Colors.textMuted} />
            <TextInput
              style={styles.input}
              value={url}
              onChangeText={setUrl}
              placeholder="https://example.com"
              placeholderTextColor={Colors.textDisabled}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>SITE NAME (OPTIONAL)</Text>
          <TextInput
            style={styles.inputFull}
            value={name}
            onChangeText={setName}
            placeholder="My Website"
            placeholderTextColor={Colors.textDisabled}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>DESCRIPTION (OPTIONAL)</Text>
          <TextInput
            style={[styles.inputFull, { minHeight: 80, textAlignVertical: 'top' }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Brief description..."
            placeholderTextColor={Colors.textDisabled}
            multiline
          />
        </View>

        <TouchableOpacity
          style={[styles.addButton, adding && { opacity: 0.5 }]}
          onPress={handleAdd}
          disabled={adding}
          activeOpacity={0.7}
        >
          {adding ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Plus size={18} color="#000" />
              <Text style={styles.addBtnText}>► REGISTER SITE</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundDark },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  backText: { color: Colors.electricBlue, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '900', color: Colors.textPrimary, letterSpacing: 2 },
  subtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 4, marginBottom: 24 },
  card: {
    backgroundColor: Colors.backgroundCard, borderRadius: 16, borderWidth: 2,
    borderColor: Colors.border, padding: 24,
  },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 10, fontWeight: '800', color: Colors.textMuted, letterSpacing: 2, marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.backgroundInput, borderWidth: 2, borderColor: Colors.border,
    borderRadius: 10, paddingHorizontal: 14,
  },
  input: {
    flex: 1, color: Colors.textPrimary, fontSize: 15, paddingVertical: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  inputFull: {
    backgroundColor: Colors.backgroundInput, borderWidth: 2, borderColor: Colors.border,
    borderRadius: 10, color: Colors.textPrimary, fontSize: 15,
    paddingHorizontal: 14, paddingVertical: 14,
  },
  addButton: {
    backgroundColor: Colors.acidGreen, borderRadius: 10, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 16, marginTop: 8,
  },
  addBtnText: { color: '#000', fontSize: 14, fontWeight: '900', letterSpacing: 2 },
});
