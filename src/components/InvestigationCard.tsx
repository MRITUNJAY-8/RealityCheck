import { StyleSheet, Text, View } from 'react-native';

import type { Assessment, InvestigationSummary } from '../models/types';
import { colors, fontSize, radius, spacing } from '../theme/theme';

// Words and color shown for each assessment.
const assessmentStyle: Record<Assessment, { label: string; color: string }> = {
  supported: { label: 'Supported by the evidence', color: colors.green },
  contradicted: { label: 'Contradicted by the evidence', color: colors.red },
  mixed: { label: 'Mixed evidence', color: colors.amber },
  insufficient: { label: 'Insufficient evidence', color: colors.textMuted },
};

export function InvestigationCard({ item }: { item: InvestigationSummary }) {
  const { label, color } = assessmentStyle[item.assessment];

  return (
    <View style={styles.card}>
      {item.isSample && <Text style={styles.badge}>DEMONSTRATION</Text>}
      <Text style={styles.claim}>{item.claim}</Text>
      <Text style={[styles.assessment, { color }]}>{label}</Text>
      <Text style={styles.meta}>
        {item.evidenceCount} {item.evidenceCount === 1 ? 'piece' : 'pieces'} of evidence
      </Text>
    </View>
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
  badge: { color: colors.violet, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  claim: { color: colors.text, fontSize: fontSize.heading, fontWeight: '700', lineHeight: 24 },
  assessment: { fontSize: fontSize.body, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: fontSize.small },
});
