import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { sampleInvestigations } from '../data/sampleInvestigations';
import { initDatabase } from '../database/schema';
import { colors } from '../theme/theme';

// Tell the navigator to use our colors, so there is no white flash between screens.
const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.blue,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

// Creates the tables (first launch only) before any screen is shown.
function setUpDatabase(db: SQLiteDatabase) {
  return initDatabase(db, sampleInvestigations);
}

// The root layout wraps every screen in the app.
export default function RootLayout() {
  return (
    <ThemeProvider value={navigationTheme}>
      <SQLiteProvider databaseName="realitycheck.db" onInit={setUpDatabase}>
        <Stack screenOptions={{ headerShadowVisible: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="investigate" options={{ title: 'Investigation' }} />
          <Stack.Screen name="report/[id]" options={{ title: 'Assessment' }} />
          <Stack.Screen name="evidence/[id]" options={{ title: 'Evidence' }} />
        </Stack>
      </SQLiteProvider>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
