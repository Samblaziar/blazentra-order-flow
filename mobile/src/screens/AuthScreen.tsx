import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useAuth } from '@/hooks/useAuth';

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#fff' },
  brand: { fontSize: 30, fontWeight: '800', color: '#000', letterSpacing: 1 },
  tagline: { fontSize: 15, color: '#555', marginTop: 4, marginBottom: 28 },
  heading: { fontSize: 22, fontWeight: '700', color: '#000', marginBottom: 16 },
  message: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  error: { color: '#b91c1c' },
  notice: { color: '#166534' },
  submit: { minHeight: 48, marginTop: 4 },
  consent: { fontSize: 13, lineHeight: 20, color: '#555', marginBottom: 12 },
  link: { color: '#000', fontWeight: '700', textDecorationLine: 'underline' },
  rowButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  rowButtonText: { fontSize: 15, color: '#000', fontWeight: '600' },
});

export default function AuthScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isSignUp = mode === 'signUp';
  const openPrivacyPolicy = () => navigation.navigate('PrivacyPolicy');

  const submit = async () => {
    setError('');
    setNotice('');
    const trimmedEmail = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Your password needs at least 6 characters.');
      return;
    }
    if (isSignUp && !fullName.trim()) {
      setError('Enter your full name.');
      return;
    }
    setBusy(true);
    try {
      if (isSignUp) {
        const result = await signUp(trimmedEmail, password, fullName.trim());
        if (result.needsEmailConfirmation) {
          setNotice('Check your email and open the confirmation link, then sign in here.');
          setMode('signIn');
          setPassword('');
        }
      } else {
        await signIn(trimmedEmail, password);
      }
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: insets.top + 40,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <Text style={styles.brand}>BLAZENTRA</Text>
        <Text style={styles.tagline}>You get what you want.</Text>

        <Text accessibilityRole="header" style={styles.heading}>
          {isSignUp ? 'Create your account' : 'Sign in'}
        </Text>

        {isSignUp ? (
          <Input
            label="Full name"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            autoComplete="name"
            accessibilityLabel="Full name"
          />
        ) : null}
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          accessibilityLabel="Email"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          accessibilityLabel="Password"
        />

        {error ? <Text style={[styles.message, styles.error]}>{error}</Text> : null}
        {notice ? <Text style={[styles.message, styles.notice]}>{notice}</Text> : null}

        {isSignUp ? (
          <Text style={styles.consent}>
            By creating an account you agree to how we handle your information, as described in our{' '}
            <Text accessibilityRole="link" style={styles.link} onPress={openPrivacyPolicy}>
              Privacy Policy
            </Text>
            .
          </Text>
        ) : null}

        <Button
          title={busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
          onPress={submit}
          disabled={busy}
          style={styles.submit}
        />

        <Pressable
          accessibilityRole="button"
          style={styles.rowButton}
          onPress={() => {
            setMode(isSignUp ? 'signIn' : 'signUp');
            setError('');
            setNotice('');
          }}
        >
          <Text style={styles.rowButtonText}>
            {isSignUp ? 'I already have an account' : 'Create a new account'}
          </Text>
        </Pressable>

        <Pressable accessibilityRole="link" style={styles.rowButton} onPress={openPrivacyPolicy}>
          <Text style={[styles.rowButtonText, styles.link]}>Read our Privacy Policy</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
