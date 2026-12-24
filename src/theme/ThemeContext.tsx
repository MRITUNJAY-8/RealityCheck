// Shares the chosen theme with every screen and remembers it in the database.
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, useColorScheme, type TextStyle, type ViewStyle } from 'react-native';

import { getSetting, setSetting } from '../database/settingsRepository';
import { darkColors, lightColors, type Colors } from './theme';

export type ThemeChoice = 'dark' | 'light' | 'system';

type ThemeValue = {
  choice: ThemeChoice;
  setChoice: (choice: ThemeChoice) => void;
  isDark: boolean;
  colors: Colors;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const phoneScheme = useColorScheme(); // the phone's own dark/light setting
  const [choice, setChoiceState] = useState<ThemeChoice>('dark');

  useEffect(() => {
    getSetting(db, 'theme')
      .then((saved) => {
        if (saved === 'dark' || saved === 'light' || saved === 'system') setChoiceState(saved);
      })
      .catch((error) => console.error('Could not read the theme', error));
  }, [db]);

  function setChoice(next: ThemeChoice) {
    setChoiceState(next);
    setSetting(db, 'theme', next).catch((error) => console.error('Could not save the theme', error));
  }

  const isDark = choice === 'system' ? phoneScheme !== 'light' : choice === 'dark';

  return (
    <ThemeContext.Provider value={{ choice, setChoice, isDark, colors: isDark ? darkColors : lightColors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside AppThemeProvider');
  return value;
}

export const useColors = () => useTheme().colors;

// Builds a stylesheet that is remade when the theme changes.
export function createStyles<T extends Record<string, ViewStyle | TextStyle>>(factory: (colors: Colors) => T) {
  return function useStyles(): T {
    const colors = useColors();
    return useMemo(() => StyleSheet.create(factory(colors)), [colors]);
  };
}
