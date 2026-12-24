// A rule-based engine: fixed, readable rules. It is NOT artificial intelligence.
// It counts and checks the evidence you give it; it cannot judge whether it is true.
import type { Assessment, Evidence } from '../models/types';
import { isWebLink } from '../utils/evidenceForm.ts';
import {
  cleanClaim,
  extractKeywords,
  findAbsoluteWords,
  findVaguePhrases,
  sharesKeyword,
  splitClaim,
} from './text.ts';
import type { AnalysisEngine, AnalysisInput, AnalysisResult } from './types';

export const MIN_CLAIM_LENGTH = 8;
export const MAX_CLAIM_LENGTH = 500;

// How many different sources one side needs before we give a verdict.
const SOURCES_NEEDED = 2;

const LIMITATIONS = [
  'RealityCheck did not search the internet.',
  'It did not open or verify any source.',
  'Supporting and opposing labels were chosen by whoever added the evidence.',
  'This is a rule-based analysis, not AI. It counts sources and does not weigh their quality.',
];

// Returns a message for the user if the claim cannot be analyzed, otherwise null.
export function validateClaim(raw: string): string | null {
  const claim = cleanClaim(raw);
  if (claim.length < MIN_CLAIM_LENGTH) return 'Please write a full statement.';
  if (claim.length > MAX_CLAIM_LENGTH) return `Please keep the claim under ${MAX_CLAIM_LENGTH} characters.`;
  if (extractKeywords(claim).length === 0) return 'Please include the subject of the claim.';
  return null;
}

// Counts different sources, so one article added twice counts once.
function countSources(evidence: Evidence[]): number {
  return new Set(evidence.map((e) => (e.url?.trim() || e.source).trim().toLowerCase())).size;
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function judge(supporting: Evidence[], opposing: Evidence[]): { assessment: Assessment; explanation: string } {
  const forCount = countSources(supporting);
  const againstCount = countSources(opposing);
  const summary = `You added ${plural(forCount, 'supporting source')} and ${plural(againstCount, 'opposing source')}.`;

  if (forCount === 0 && againstCount === 0) {
    return { assessment: 'insufficient', explanation: 'There is no evidence for or against this claim yet.' };
  }
  if (forCount > 0 && againstCount > 0) {
    return { assessment: 'mixed', explanation: `${summary} The evidence points both ways.` };
  }
  if (Math.max(forCount, againstCount) < SOURCES_NEEDED) {
    return {
      assessment: 'insufficient',
      explanation: `${summary} At least ${SOURCES_NEEDED} different sources are needed for an assessment.`,
    };
  }
  return forCount > 0
    ? { assessment: 'supported', explanation: `${summary} Based only on these, the claim is supported.` }
    : { assessment: 'contradicted', explanation: `${summary} Based only on these, the claim is contradicted.` };
}

function analyzeNow({ claim: raw, evidence }: AnalysisInput): AnalysisResult {
  const problem = validateClaim(raw);
  if (problem) throw new Error(problem);

  const claim = cleanClaim(raw);
  const keywords = extractKeywords(claim);
  const parts = splitClaim(claim);
  const supporting = evidence.filter((e) => e.stance === 'supporting');
  const opposing = evidence.filter((e) => e.stance === 'opposing');
  const evidenceText = (e: Evidence) => `${e.title} ${e.description}`;

  const uncertainties: string[] = [];

  const absolute = findAbsoluteWords(claim);
  if (absolute.length) {
    uncertainties.push(`The claim uses absolute wording (${absolute.join(', ')}), which needs especially strong evidence.`);
  }
  if (findVaguePhrases(claim).length) {
    uncertainties.push('The claim refers to studies or experts without naming them.');
  }
  if (evidence.length === 0) {
    uncertainties.push('Missing: at least one source to examine.');
  } else {
    if (supporting.length === 0) uncertainties.push('Missing: no supporting evidence has been added. Did you look for it?');
    if (opposing.length === 0) uncertainties.push('Missing: no opposing evidence has been added. Did you look for it?');
    if (parts.length > 1) {
      for (const part of parts) {
        const partKeywords = extractKeywords(part);
        if (!evidence.some((e) => sharesKeyword(evidenceText(e), partKeywords))) {
          uncertainties.push(`No evidence appears to mention this part: "${part}".`);
        }
      }
    }
    for (const item of evidence) {
      if (!sharesKeyword(evidenceText(item), keywords)) {
        uncertainties.push(`"${item.title}" shares no keywords with the claim. Check that it is relevant.`);
      }
      if (!isWebLink(item.url ?? '')) {
        uncertainties.push(`"${item.title}" has no working-looking web link, so it is harder to check.`);
      }
    }
  }

  const { assessment, explanation } = judge(supporting, opposing);

  return {
    claim,
    keywords,
    parts,
    assessment,
    explanation,
    uncertainties,
    limitations: LIMITATIONS,
    stages: [
      { title: 'Read the claim', detail: claim },
      { title: 'Found keywords', detail: keywords.join(', ') },
      { title: 'Broke it into parts', detail: plural(parts.length, 'part') },
      {
        title: 'Compared the evidence',
        detail: `${supporting.length} supporting, ${opposing.length} opposing, ${evidence.length - supporting.length - opposing.length} neutral`,
      },
      { title: 'Listed what is missing', detail: plural(uncertainties.length, 'open point') },
    ],
  };
}

export const ruleBasedEngine: AnalysisEngine = {
  name: 'Rule-based analysis',
  analyze: async (input) => analyzeNow(input),
};
