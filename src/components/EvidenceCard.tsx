import { Linking, Pressable, Text, View } from 'react-native';

import type { Evidence } from '../models/types';
import { useLanguage } from '../i18n/LanguageContext';
import { stanceColor } from '../theme/labels';
import { fontSize, radius, spacing } from '../theme/theme';
import { sourceName } from '../utils/sourceName';
import { isWebLink } from '../utils/links';
import { createStyles, useColors } from '../theme/ThemeContext';

export function EvidenceCard({ item }: { item: Evidence }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useLanguage();
  const url = item.url;
  const color = colors[stanceColor[item.stance]];

  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={[styles.stance, { color }]}>{t(item.stance).toUpperCase()}</Text>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.source}>{sourceName(item.source, t)}</Text>
      <Text style={styles.description}>{item.description}</Text>
      {url && isWebLink(url) ? (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(url)}>
          <Text style={styles.link}>{t('openSource')} ↗</Text>
        </Pressable>
      ) : (
        <Text style={styles.source}>{t('noLink')}</Text>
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
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stance: { fontSize: 12, fontWeight: '800' },
  title: { color: colors.text, fontSize: fontSize.heading, fontWeight: '700' },
  source: { color: colors.textMuted, fontSize: fontSize.small },
  description: { color: colors.text, fontSize: fontSize.body, lineHeight: 22 },
  link: { color: colors.primary, fontSize: fontSize.small, textDecorationLine: 'underline' },
}));
