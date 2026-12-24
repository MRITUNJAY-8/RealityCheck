// Words and colors for each assessment and stance, used on several screens.
import type { Assessment, Stance } from '../models/types';
import { colors } from './theme';

export const assessmentStyle: Record<Assessment, { label: string; color: string }> = {
  supported: { label: 'Supported by the evidence', color: colors.green },
  contradicted: { label: 'Contradicted by the evidence', color: colors.red },
  mixed: { label: 'Mixed evidence', color: colors.amber },
  insufficient: { label: 'Insufficient evidence', color: colors.textMuted },
};

export const stanceStyle: Record<Stance, { label: string; color: string }> = {
  supporting: { label: 'Supporting', color: colors.green },
  opposing: { label: 'Opposing', color: colors.red },
  neutral: { label: 'Neutral', color: colors.textMuted },
};
