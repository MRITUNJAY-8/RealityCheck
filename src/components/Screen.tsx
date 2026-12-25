import { LinearGradient } from 'expo-linear-gradient';
import { Children, isValidElement, useRef, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, spacing } from '../theme/theme';
import { Particles } from './Particles';
import { ScrollReveal } from './ScrollReveal';

type ScreenProps = {
  title?: string; // leave out on screens that already have a header bar
  subtitle?: string;
  children: ReactNode;
};

// The frame shared by all screens: glowing background, safe area and scrolling.
export function Screen({ title, subtitle, children }: ScreenProps) {
  const styles = useStyles();
  const colors = useColors();
  const scrollY = useRef(new Animated.Value(0)).current; // how far down we are

  return (
    <LinearGradient
      colors={[colors.backgroundTop, colors.background, colors.backgroundBottom]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.fill}>
      <Particles />
      <SafeAreaView style={styles.fill} edges={title ? ['top'] : ['bottom']}>
        <KeyboardAvoidingView style={styles.fill} behavior="padding">
          <Animated.ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}>
            {title && <Text style={styles.title}>{title}</Text>}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            {Children.toArray(children).map((child, index) => (
              <ScrollReveal key={isValidElement(child) ? child.key : index} scrollY={scrollY}>
                {child}
              </ScrollReveal>
            ))}
          </Animated.ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const useStyles = createStyles((colors) => ({
  fill: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: '800' },
  subtitle: { color: colors.highlight, fontSize: fontSize.body, lineHeight: 24 },
}));
