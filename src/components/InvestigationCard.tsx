import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import type { InvestigationSummary } from '../models/types';
import { useLanguage } from '../i18n/LanguageContext';
import { assessmentStyle } from '../theme/labels';
import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, radius, spacing } from '../theme/theme';

type Props = {
  item: InvestigationSummary;
  onToggleSave?: () => void; // the two buttons appear only when these are given
  onDelete?: () => void;
};

export function InvestigationCard({ item, onToggleSave, onDelete }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const { color, icon } = assessmentStyle[item.assessment];
  const { t } = useLanguage();

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/report/${item.id}`)}>
      {item.isSample && <Text style={styles.badge}>{t('demo')}</Text>}
      <Text style={styles.claim}>{item.claim}</Text>
      <View style={styles.verdict}>
        <Ionicons name={icon} size={18} color={colors[color]} />
        <Text style={[styles.assessment, { color: colors[color] }]}>{t(item.assessment)}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.meta}>
          {t('sources', item.evidenceCount)}
        </Text>
        {onToggleSave && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.isSaved ? t('unsave') : t('save')}
            hitSlop={12}
            onPress={onToggleSave}>
            <Ionicons name={item.isSaved ? 'bookmark' : 'bookmark-outline'} size={22} color={colors.primary} />
          </Pressable>
        )}
        {onDelete && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('delete')} hitSlop={12} onPress={onDelete}>
            <Ionicons name="trash-outline" size={22} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  pressed: { opacity: 0.7 },
  badge: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  claim: { color: colors.text, fontSize: fontSize.heading, fontWeight: '700', lineHeight: 24 },
  assessment: { fontSize: fontSize.body, fontWeight: '600' },
  verdict: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  footer: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  meta: { flex: 1, color: colors.textMuted, fontSize: fontSize.small },
}));
