import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  name: { fontSize: 22, fontWeight: '700', color: '#000' },
  email: { fontSize: 15, color: '#555', marginTop: 4, marginBottom: 24 },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e5e5e5',
    marginBottom: 24,
  },
  rowText: { flex: 1, fontSize: 16, color: '#000', marginLeft: 12 },
  error: { fontSize: 14, color: '#b91c1c', marginTop: 12 },
  signOut: { minHeight: 48 },
});

export default function ProfileScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSignOut = async () => {
    setError('');
    setBusy(true);
    try {
      await signOut();
    } catch {
      setError('We could not sign you out. Please try again.');
      setBusy(false);
    }
  };

  const fullName = typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24 }}
    >
      <Text style={styles.name}>{fullName || 'Your account'}</Text>
      <Text style={styles.email}>{user?.email ?? ''}</Text>

      <Pressable
        accessibilityRole="link"
        style={styles.row}
        onPress={() => navigation.getParent()?.navigate('PrivacyPolicy')}
      >
        <Ionicons name="shield-checkmark-outline" size={22} color={styles.rowText.color} />
        <Text style={styles.rowText}>Privacy Policy</Text>
        <Ionicons name="chevron-forward" size={20} color={styles.email.color} />
      </Pressable>

      <Button
        title={busy ? 'Signing out…' : 'Sign out'}
        variant="secondary"
        onPress={handleSignOut}
        disabled={busy}
        style={styles.signOut}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}
