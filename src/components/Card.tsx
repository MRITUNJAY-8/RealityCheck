import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { fontSize, radius, spacing } from '../theme/theme';
import { createStyles, useColors } from '../theme/ThemeContext';

type CardProps = {
  icon: keyof typeof Ionicons.glyphMap; // only real icon names are allowed
  title: string;
  description: string;
};

export function Card({ icon, title, description }: CardProps) {
  const styles = useStyles();
  const colors = useColors();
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

const useStyles = createStyles((colors) => ({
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
}));
