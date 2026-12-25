import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { LaunchScreen } from '../components/LaunchScreen';
import { sampleInvestigations } from '../data/sampleInvestigations';
import { initDatabase } from '../database/schema';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import { AppThemeProvider, useTheme } from '../theme/ThemeContext';

// Creates the tables (first launch only) before any screen is shown.
function setUpDatabase(db: SQLiteDatabase) {
  return initDatabase(db, sampleInvestigations);
}

// Tells the navigator to use our colors, and lists the screens.
function Navigation() {
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.solid,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShadowVisible: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="language" options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="investigate" options={{ title: t('investigation') }} />
        <Stack.Screen name="report/[id]" options={{ title: t('assessment') }} />
        <Stack.Screen name="evidence/[id]" options={{ title: t('evidence') }} />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

// The root layout wraps every screen in the app.
export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="realitycheck.db" onInit={setUpDatabase}>
      <AppThemeProvider>
        <LanguageProvider>
          <Navigation />
          <LaunchScreen />
        </LanguageProvider>
      </AppThemeProvider>
    </SQLiteProvider>
  );
}
