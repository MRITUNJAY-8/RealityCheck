import { Linking, Pressable, Text, View } from 'react-native';

import type { Evidence } from '../models/types';
import { stanceStyle } from '../theme/labels';
import { fontSize, radius, spacing } from '../theme/theme';
import { isWebLink } from '../utils/evidenceForm';
import { createStyles, useColors } from '../theme/ThemeContext';

export function EvidenceCard({ item }: { item: Evidence }) {
  const styles = useStyles();
  const colors = useColors();
  const { label, color: colorName } = stanceStyle[item.stance];
  const url = item.url;
  const color = colors[colorName];

  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={[styles.stance, { color }]}>{label.toUpperCase()}</Text>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.source}>{item.source}</Text>
      <Text style={styles.description}>{item.description}</Text>
      {url && isWebLink(url) ? (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(url)}>
          <Text style={styles.link}>{url}</Text>
        </Pressable>
      ) : (
        <Text style={styles.source}>No link provided</Text>
      )}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 4,
  },
  stance: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.text, fontSize: fontSize.heading, fontWeight: '700' },
  source: { color: colors.textMuted, fontSize: fontSize.small },
  description: { color: colors.text, fontSize: fontSize.body, lineHeight: 22 },
  link: { color: colors.blue, fontSize: fontSize.small, textDecorationLine: 'underline' },
}));
