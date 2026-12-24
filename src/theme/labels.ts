// Words and colors for each assessment and stance, used on several screens.
import type { Assessment, Stance } from '../models/types';
import type { Colors } from './theme';

export const assessmentStyle: Record<Assessment, { label: string; color: keyof Colors }> = {
  supported: { label: 'Supported by the evidence', color: 'green' },
  contradicted: { label: 'Contradicted by the evidence', color: 'red' },
  mixed: { label: 'Mixed evidence', color: 'amber' },
  insufficient: { label: 'Insufficient evidence', color: 'textMuted' },
};

export const stanceStyle: Record<Stance, { label: string; color: keyof Colors }> = {
  supporting: { label: 'Supporting', color: 'green' },
  opposing: { label: 'Opposing', color: 'red' },
  neutral: { label: 'Neutral', color: 'textMuted' },
};
