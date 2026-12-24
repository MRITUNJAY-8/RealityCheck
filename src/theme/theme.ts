// One place for every color and size, so the whole app stays consistent.
export const darkColors = {
  background: '#04050D', // deep space
  backgroundTop: '#0B1234',
  backgroundBottom: '#150A2E',
  surface: 'rgba(120, 150, 255, 0.08)', // glass
  solid: '#0A0E22', // for bars that must not be see-through
  border: 'rgba(125, 160, 255, 0.22)',
  blue: '#4F7CFF',
  cyan: '#22D3EE',
  violet: '#A855F7',
  text: '#F2F6FF',
  textMuted: '#9AA6C8',
  onAccent: '#FFFFFF',
  green: '#34F5A6',
  red: '#FF5C7A',
  amber: '#FFC94D',
};

export type Colors = typeof darkColors;

// Same names, different values. Accents are darker so they stay readable on white.
export const lightColors: Colors = {
  background: '#F4F6FF',
  backgroundTop: '#E6EDFF',
  backgroundBottom: '#F1E8FF',
  surface: 'rgba(255, 255, 255, 0.85)',
  solid: '#FFFFFF',
  border: 'rgba(60, 80, 180, 0.2)',
  blue: '#2F5BE0',
  cyan: '#0E7490',
  violet: '#7C3AED',
  text: '#10152B',
  textMuted: '#4F5A7A',
  onAccent: '#FFFFFF',
  green: '#047857',
  red: '#BE123C',
  amber: '#92600A',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { md: 14, lg: 22 };

export const fontSize = { small: 13, body: 15, heading: 18, title: 30 };
