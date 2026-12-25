import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

import { useLanguage } from '../i18n/LanguageContext';
import { getSetting } from '../database/settingsRepository';
import { darkColors, fontSize, spacing } from '../theme/theme';
import { FadeIn } from './FadeIn';
import { Logo } from './Logo';
import { Particles } from './Particles';

const SHOW_MS = 1500;

// Covers the app for a moment at startup, then fades away. On the very first
// launch it also opens the introduction underneath before fading.
export function LaunchScreen() {
  const db = useSQLiteContext();
  const { t } = useLanguage();
  const [visible, setVisible] = useState(true);
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        if (!(await getSetting(db, 'language'))) router.push('/language');
        else if ((await getSetting(db, 'onboarded')) !== 'yes') router.push('/onboarding');
      } catch (error) {
        console.error('Could not check for first launch', error);
      }
      Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => setVisible(false));
    }, SHOW_MS);
    return () => clearTimeout(timer);
  }, [db, opacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.cover, { opacity }]}>
      <Particles colors={darkColors} />
      <FadeIn>
        <Logo size={150} />
      </FadeIn>
      <FadeIn delay={250}>
        <Text style={styles.name}>RealityCheck</Text>
      </FadeIn>
      <FadeIn delay={450}>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </FadeIn>
    </Animated.View>
  );
}

// Always dark, to match the launch screen Android shows just before it.
const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: darkColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  name: { color: darkColors.text, fontSize: fontSize.title, fontWeight: '800', textAlign: 'center' },
  tagline: { color: darkColors.textMuted, fontSize: fontSize.body, textAlign: 'center' },
});
