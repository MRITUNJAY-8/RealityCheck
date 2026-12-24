import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { sampleInvestigations } from '../data/sampleInvestigations';
import { initDatabase } from '../database/schema';
import { AppThemeProvider, useTheme } from '../theme/ThemeContext';

// Creates the tables (first launch only) before any screen is shown.
function setUpDatabase(db: SQLiteDatabase) {
  return initDatabase(db, sampleInvestigations);
}

// Tells the navigator to use our colors, and lists the screens.
function Navigation() {
  const { colors, isDark } = useTheme();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.blue,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShadowVisible: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="investigate" options={{ title: 'Investigation' }} />
        <Stack.Screen name="report/[id]" options={{ title: 'Assessment' }} />
        <Stack.Screen name="evidence/[id]" options={{ title: 'Evidence' }} />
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
        <Navigation />
      </AppThemeProvider>
    </SQLiteProvider>
  );
}
