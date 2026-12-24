// The "guess before you see" game.
import type { Assessment } from '../models/types';

export type Guess = 'true' | 'false';
export type Score = { played: number; right: number };

// Only a clear verdict can be won or lost; otherwise null.
export function judgeGuess(guess: Guess, assessment: Assessment): boolean | null {
  if (assessment === 'supported') return guess === 'true';
  if (assessment === 'contradicted') return guess === 'false';
  return null;
}

export function readScore(saved: string | null): Score {
  try {
    const value = JSON.parse(saved ?? '');
    return { played: Number(value.played) || 0, right: Number(value.right) || 0 };
  } catch {
    return { played: 0, right: 0 };
  }
}

export const addResult = (score: Score, won: boolean): Score => ({
  played: score.played + 1,
  right: score.right + (won ? 1 : 0),
});

export function level(right: number): 'lvl1' | 'lvl2' | 'lvl3' {
  if (right >= 15) return 'lvl3';
  return right >= 5 ? 'lvl2' : 'lvl1';
}
