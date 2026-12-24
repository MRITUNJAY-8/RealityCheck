// Only http and https links may be opened. Anything else is ignored.
export function isWebLink(url: string): boolean {
  return /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(url.trim());
}
