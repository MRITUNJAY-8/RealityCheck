// One place for every color and size, so the whole app stays consistent.
export const darkColors = {
  background: '#0C0E14', // deep charcoal
  surface: '#141927', // subtle navy
  border: '#232A3D',
  blue: '#4F7CFF',
  violet: '#8B5CF6',
  text: '#F2F4FA',
  textMuted: '#98A1B8',
  onAccent: '#FFFFFF', // text on a blue button
  green: '#34D399',
  red: '#F87171',
  amber: '#FBBF24',
};

export type Colors = typeof darkColors;

// Same names, different values. Accents are darker so they stay readable on white.
export const lightColors: Colors = {
  background: '#F5F6FA',
  surface: '#FFFFFF',
  border: '#DDE1EC',
  blue: '#2F5BE0',
  violet: '#6D28D9',
  text: '#121624',
  textMuted: '#565E75',
  onAccent: '#FFFFFF',
  green: '#047857',
  red: '#B91C1C',
  amber: '#92600A',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { md: 12, lg: 18 };

export const fontSize = { small: 13, body: 15, heading: 18, title: 30 };
