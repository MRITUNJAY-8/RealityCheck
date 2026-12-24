import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { InvestigationSummary } from '../models/types';
import { assessmentStyle } from '../theme/labels';
import { colors, fontSize, radius, spacing } from '../theme/theme';

export function InvestigationCard({ item }: { item: InvestigationSummary }) {
  const { label, color } = assessmentStyle[item.assessment];

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/report/${item.id}`)}>
      {item.isSample && <Text style={styles.badge}>DEMONSTRATION</Text>}
      <Text style={styles.claim}>{item.claim}</Text>
      <Text style={[styles.assessment, { color }]}>{label}</Text>
      <Text style={styles.meta}>
        {item.evidenceCount} {item.evidenceCount === 1 ? 'piece' : 'pieces'} of evidence
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  pressed: { opacity: 0.7 },
  badge: { color: colors.violet, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  claim: { color: colors.text, fontSize: fontSize.heading, fontWeight: '700', lineHeight: 24 },
  assessment: { fontSize: fontSize.body, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: fontSize.small },
});
