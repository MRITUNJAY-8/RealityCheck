import { Text, View } from 'react-native';

import { useLanguage } from '../i18n/LanguageContext';
import type { Evidence, Stance } from '../models/types';
import { stanceColor } from '../theme/labels';
import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, spacing } from '../theme/theme';

const STANCES: Stance[] = ['supporting', 'neutral', 'opposing'];

// A bar showing how many sources are on each side. It shows counts, not certainty.
export function EvidenceMeter({ evidence }: { evidence: Evidence[] }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useLanguage();
  const groups = STANCES.map((stance) => ({
    stance,
    count: evidence.filter((e) => e.stance === stance).length,
    color: colors[stanceColor[stance]],
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        {groups
          .filter((g) => g.count > 0)
          .map((g) => (
            <View key={g.stance} style={{ flex: g.count, backgroundColor: g.color }} />
          ))}
      </View>
      <View style={styles.legend}>
        {groups.map((g) => (
          <Text key={g.stance} style={[styles.item, { color: g.color }]}>
            {t(g.stance)}: {g.count}
          </Text>
        ))}
      </View>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  wrap: { gap: spacing.sm },
  bar: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: colors.border, gap: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm },
  item: { fontSize: fontSize.small, fontWeight: '700' },
}));
