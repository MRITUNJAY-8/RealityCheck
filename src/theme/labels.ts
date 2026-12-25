// Color and icon for each assessment and stance. The words come from the translations.
import type { Assessment, Stance } from '../models/types';
import type { Colors } from './theme';

export const assessmentStyle = {
  supported: { color: 'green', icon: 'checkmark-circle' },
  contradicted: { color: 'red', icon: 'close-circle' },
  mixed: { color: 'amber', icon: 'git-compare' },
  insufficient: { color: 'textMuted', icon: 'help-circle' },
  answered: { color: 'highlight', icon: 'bulb' },
} as const satisfies Record<Assessment, { color: keyof Colors; icon: string }>;

export const stanceColor = {
  supporting: 'green',
  opposing: 'red',
  neutral: 'textMuted',
} as const satisfies Record<Stance, keyof Colors>;
