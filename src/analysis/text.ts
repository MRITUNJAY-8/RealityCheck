// Small text helpers. Each takes text in and gives a result back.

// Common words that say little about the topic of a claim.
const STOP_WORDS = new Set(
  ('a an and are as at be been but by can could did do does for from had has have he her his how i if in into is it its ' +
    'may might more most my no not of on or our she should so some than that the their them then there these they this ' +
    'those to was we were what when which who why will with would you your every all also just only very').split(' '),
);

// Trim, collapse repeated spaces and remove wrapping quote marks.
export function cleanClaim(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .trim();
}

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[.,!?;:"“”‘()[\]{}…—–/\\-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

// A very rough way to treat "colds" and "cold" as the same word.
function singular(word: string): string {
  return word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
}

export function extractKeywords(text: string): string[] {
  const keywords = words(text)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    .map(singular);
  return [...new Set(keywords)]; // a Set removes duplicates
}

// Splits "A cures colds and B prevents flu" into two parts. It only splits when
// both sides are long enough to be statements, so "salt and pepper" stays whole.
export function splitClaim(claim: string): string[] {
  const sentences = claim
    .split(/[.!?;]+\s+|;/)
    .map((s) => s.replace(/[.!?]+$/, '').trim())
    .filter(Boolean);

  return sentences.flatMap((sentence) => {
    const pieces = sentence.split(/,?\s+(?:and|but)\s+/i);
    const allAreStatements = pieces.every((piece) => words(piece).length >= 3);
    return pieces.length > 1 && allAreStatements ? pieces : [sentence];
  });
}

// Words that make a claim absolute, and therefore harder to support.
export function findAbsoluteWords(claim: string): string[] {
  const absolute = ['always', 'never', 'all', 'every', 'everyone', 'nobody', 'proven', 'guaranteed', 'completely', 'cures', 'impossible', '100%'];
  return [...new Set(words(claim).filter((word) => absolute.includes(word)))];
}

// Phrases that appeal to authority without saying who.
export function findVaguePhrases(claim: string): string[] {
  const phrases = ['studies show', 'research shows', 'experts say', 'scientists say', 'doctors say', 'they say', 'it is said', 'people say'];
  const text = words(claim).join(' ');
  return phrases.filter((phrase) => text.includes(phrase));
}

export function sharesKeyword(text: string, keywords: string[]): boolean {
  const found = new Set(extractKeywords(text));
  return keywords.some((keyword) => found.has(keyword));
}
