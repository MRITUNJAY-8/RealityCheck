import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { Particles } from '../components/Particles';
import { useLanguage } from '../i18n/LanguageContext';
import type { Key } from '../i18n/strings';
import { setSetting } from '../database/settingsRepository';
import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, spacing } from '../theme/theme';

type Slide = { icon: keyof typeof Ionicons.glyphMap | null; title: Key; text: Key };

const SLIDES: Slide[] = [
  { icon: null, title: 'tagline', text: 'on1' }, // shows the logo
  { icon: 'search-outline', title: 'on2title', text: 'on2' },
  { icon: 'checkmark-done-circle-outline', title: 'on3title', text: 'on3' },
  { icon: 'shield-checkmark-outline', title: 'on4title', text: 'on4' },
];

export default function OnboardingScreen() {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useLanguage();
  const db = useSQLiteContext();
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const slider = useRef<ScrollViewInstance>(null);
  const isLast = page === SLIDES.length - 1;

  function finish() {
    setSetting(db, 'onboarded', 'yes').catch((error) => console.error('Could not save', error));
    router.back();
  }

  function next() {
    if (isLast) return finish();
    slider.current?.scrollTo({ x: width * (page + 1), animated: true });
    setPage(page + 1);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Particles />
      <ScrollView
        ref={slider}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}>
        {SLIDES.map((slide) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            {slide.icon ? <Ionicons name={slide.icon} size={96} color={colors.accent} /> : <Logo size={120} />}
            <Text style={styles.title}>{t(slide.title)}</Text>
            <Text style={styles.text}>{t(slide.text)}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, index) => (
            <View key={slide.title} style={[styles.dot, index === page && styles.activeDot]} />
          ))}
        </View>
        <Button label={t(isLast ? 'start' : 'next')} onPress={next} />
        {!isLast && <Button label={t('skip')} secondary onPress={finish} />}
      </View>
    </SafeAreaView>
  );
}

const useStyles = createStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.backgroundTop },
  slide: { alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: '800', textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: fontSize.heading, lineHeight: 30, textAlign: 'center' },
  footer: { padding: spacing.lg, gap: spacing.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  activeDot: { width: 24, backgroundColor: colors.primary },
}));
