import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { useLanguage } from '../i18n/LanguageContext';
import type { Assessment } from '../models/types';
import { assessmentStyle } from '../theme/labels';
import { createStyles, useColors } from '../theme/ThemeContext';
import { spacing } from '../theme/theme';

// The large glowing circle that shows the verdict.
export function VerdictBadge({ assessment }: { assessment: Assessment }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useLanguage();
  const { color, icon } = assessmentStyle[assessment];
  const value = colors[color];

  return (
    <View style={styles.wrap}>
      <View style={[styles.ring, { borderColor: value, boxShadow: `0px 0px 36px ${value}` }]}>
        <Ionicons name={icon} size={60} color={value} />
      </View>
      <Text style={[styles.label, { color: value }]}>{t(assessment)}</Text>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  wrap: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  ring: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  label: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
}));
