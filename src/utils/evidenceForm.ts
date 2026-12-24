import type { Evidence, Stance } from '../models/types';

// What the user has typed into the evidence form.
export type EvidenceDraft = {
  title: string;
  source: string;
  description: string;
  url: string;
  stance: Stance | null;
};

export const emptyDraft: EvidenceDraft = { title: '', source: '', description: '', url: '', stance: null };

export function isDraftEmpty(draft: EvidenceDraft): boolean {
  return !draft.title.trim() && !draft.source.trim() && !draft.description.trim() && !draft.url.trim();
}

// Only http and https links may be opened. Anything else is ignored.
export function isWebLink(url: string): boolean {
  return /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(url.trim());
}

// Turns the typed text into evidence, or explains what is missing.
export function readDraft(draft: EvidenceDraft): { evidence: Evidence } | { error: string } {
  const title = draft.title.trim();
  const source = draft.source.trim();
  const description = draft.description.trim();
  let url = draft.url.trim();

  if (!title || !source || !description) return { error: 'Fill in the title, source and description.' };
  if (!draft.stance) return { error: 'Choose whether it supports, opposes or is neutral.' };
  if (url.startsWith('www.')) url = `https://${url}`;
  if (url && !isWebLink(url)) return { error: 'The link should look like https://example.org/page' };

  return { evidence: { title, source, description, stance: draft.stance, url: url || null } };
}
