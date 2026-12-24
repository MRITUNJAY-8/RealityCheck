import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '../theme/theme';

type CardProps = {
  icon: keyof typeof Ionicons.glyphMap; // only real icon names are allowed
  title: string;
  description: string;
};

export function Card({ icon, title, description }: CardProps) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={24} color={colors.violet} />
      <View style={styles.textColumn}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  textColumn: { flex: 1, gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSize.heading, fontWeight: '700' },
  description: { color: colors.textMuted, fontSize: fontSize.small, lineHeight: 19 },
});
