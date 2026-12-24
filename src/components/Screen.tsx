import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, spacing } from '../theme/theme';

type ScreenProps = {
  title?: string; // leave out on screens that already have a header bar
  subtitle?: string;
  children: ReactNode;
};

// The frame shared by all screens: glowing background, safe area and scrolling.
export function Screen({ title, subtitle, children }: ScreenProps) {
  const styles = useStyles();
  const colors = useColors();

  return (
    <LinearGradient
      colors={[colors.backgroundTop, colors.background, colors.backgroundBottom]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.fill}>
      <SafeAreaView style={styles.fill} edges={title ? ['top'] : ['bottom']}>
        <KeyboardAvoidingView style={styles.fill} behavior="padding">
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {title && <Text style={styles.title}>{title}</Text>}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const useStyles = createStyles((colors) => ({
  fill: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: '800' },
  subtitle: { color: colors.cyan, fontSize: fontSize.body, lineHeight: 24 },
}));
