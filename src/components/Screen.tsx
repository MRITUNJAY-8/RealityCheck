import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fontSize, spacing } from '../theme/theme';
import { createStyles } from '../theme/ThemeContext';

type ScreenProps = {
  title?: string; // leave out on screens that already have a header bar
  subtitle?: string;
  children: ReactNode; // whatever is written between <Screen> and </Screen>
};

// The frame shared by all screens: safe area, scrolling and a heading.
export function Screen({ title, subtitle, children }: ScreenProps) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.safeArea} edges={title ? ['top'] : ['bottom']}>
      {/* Keeps the keyboard from covering the text boxes */}
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {title && <Text style={styles.title}>{title}</Text>}
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = createStyles((colors) => ({
  safeArea: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: fontSize.body, lineHeight: 22 },
}));
