import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  PRIVACY_POLICY_INTRO,
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_UPDATED,
} from '@/lib/privacyPolicy';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: '700', color: '#000' },
  updated: { fontSize: 13, color: '#666', marginTop: 4, marginBottom: 16 },
  paragraph: { fontSize: 15, lineHeight: 22, color: '#222', marginBottom: 10 },
  heading: { fontSize: 18, fontWeight: '700', color: '#000', marginTop: 16, marginBottom: 8 },
  bulletRow: { flexDirection: 'row', marginBottom: 8 },
  bulletDot: { width: 16, fontSize: 15, lineHeight: 22, color: '#222' },
  bulletText: { flex: 1, fontSize: 15, lineHeight: 22, color: '#222' },
});

export default function PrivacyPolicyScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32 }}
    >
      <Text accessibilityRole="header" style={styles.title}>
        Privacy Policy
      </Text>
      <Text style={styles.updated}>Last updated: {PRIVACY_POLICY_UPDATED}</Text>
      <Text style={styles.paragraph}>{PRIVACY_POLICY_INTRO}</Text>

      {PRIVACY_POLICY_SECTIONS.map((section) => (
        <View key={section.title}>
          <Text accessibilityRole="header" style={styles.heading}>
            {section.title}
          </Text>
          {section.bullets?.map((bullet) => (
            <View key={bullet} style={styles.bulletRow}>
              <Text style={styles.bulletDot}>{'\u2022'}</Text>
              <Text style={styles.bulletText}>{bullet}</Text>
            </View>
          ))}
          {section.paragraphs?.map((paragraph) => (
            <Text key={paragraph} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
