// Checks on the typed claim, done before anything is sent anywhere.
export const MIN_CLAIM_LENGTH = 8;
export const MAX_CLAIM_LENGTH = 500;

// Trim, collapse repeated spaces and remove wrapping quote marks.
export function cleanClaim(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .trim();
}

// Chinese, Japanese, Thai, Burmese and Khmer are written without spaces.
const UNSPACED = /[\u3040-\u30ff\u4e00-\u9fff\u0e00-\u0e7f\u1000-\u109f\u1780-\u17ff]/;

// Returns which message to show if the text cannot be examined, otherwise null.
export function validateClaim(raw: string): 'errShort' | 'errLong' | null {
  const claim = cleanClaim(raw);
  const tooShort = UNSPACED.test(claim) ? claim.length < 4 : claim.length < MIN_CLAIM_LENGTH || !claim.includes(' ');
  if (tooShort) return 'errShort';
  if (claim.length > MAX_CLAIM_LENGTH) return 'errLong';
  return null;
}

const FILLER = new Set(
  ('a an the is are was were be been do does did can could will would should must may might not no never you your we our ' +
    'i my it its they their them this that these those there of in on at to for from with by and or if when then than ' +
    'as so very only also ever really actually true false why how what who which whether cause causes caused make makes ' +
    'give gives get gets bring brings people person').split(' '),
);

// The telling words of a text, used to find the right passage in a long article.
export const keywords = (text: string): string[] => [
  ...new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => word.length > 2 && !FILLER.has(word))),
];

// For a plain English claim the search words can be picked here, which saves
// one call to the AI. Returns null when the AI is needed, e.g. to translate.
export function quickQueries(claim: string): string[] | null {
  const plain = /^[\x20-\x7E‘’“”]+$/.test(claim);
  if (!plain || !/\b(the|is|are|does|can|causes?|of|and|you|should)\b/i.test(claim)) return null;
  const words = (claim.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => !FILLER.has(word));
  if (words.length < 2) return null;
  return [...new Set([words.slice(0, 4).join(' '), words.slice(-3).join(' ')])];
}
