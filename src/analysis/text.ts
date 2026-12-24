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

// Returns a message for the user if the claim cannot be examined, otherwise null.
export function validateClaim(raw: string): string | null {
  const claim = cleanClaim(raw);
  if (claim.length < MIN_CLAIM_LENGTH || !claim.includes(' ')) return 'Please write a full statement.';
  if (claim.length > MAX_CLAIM_LENGTH) return `Please keep the claim under ${MAX_CLAIM_LENGTH} characters.`;
  return null;
}
