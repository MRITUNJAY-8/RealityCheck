// One place for every color and size, so the whole app stays consistent.
// "Aurora": emerald, aqua and lime glowing on a near-black background.
export const darkColors = {
  background: '#010806',
  backgroundTop: '#03241C',
  backgroundBottom: '#101C04',
  surface: 'rgba(60, 255, 190, 0.07)', // glass
  solid: '#04120E', // for bars that must not be see-through
  border: 'rgba(60, 255, 190, 0.24)',
  primary: '#00F5A0', // emerald
  highlight: '#5CFFE1', // aqua
  accent: '#C8FF3D', // lime
  text: '#EFFFF8',
  textMuted: '#93B8AB',
  onAccent: '#02150F',
  green: '#34F57A',
  red: '#FF5C7A',
  amber: '#FFC94D',
};

export type Colors = typeof darkColors;

// Same names, different values. Accents are darker so they stay readable on white.
export const lightColors: Colors = {
  background: '#F2FBF7',
  backgroundTop: '#DDF7EC',
  backgroundBottom: '#F3FADF',
  surface: 'rgba(255, 255, 255, 0.85)',
  solid: '#FFFFFF',
  border: 'rgba(6, 95, 70, 0.22)',
  primary: '#047857',
  highlight: '#0F766E',
  accent: '#4D7C0F',
  text: '#062019',
  textMuted: '#3F5F55',
  onAccent: '#FFFFFF',
  green: '#15803D',
  red: '#BE123C',
  amber: '#92600A',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { md: 14, lg: 22 };

export const fontSize = { small: 13, body: 15, heading: 18, title: 30 };
