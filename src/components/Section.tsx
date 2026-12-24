import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { fontSize, spacing } from '../theme/theme';
import { createStyles } from '../theme/ThemeContext';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

// A plain paragraph inside a section.
export function Paragraph({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.paragraph}>{children}</Text>;
}

const useStyles = createStyles((colors) => ({
  section: { gap: spacing.sm, marginTop: spacing.sm },
  title: { color: colors.text, fontSize: fontSize.heading, fontWeight: '700' },
  paragraph: { color: colors.textMuted, fontSize: fontSize.body, lineHeight: 22 },
}));
