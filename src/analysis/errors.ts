import type { Key } from '../i18n/strings';

// An expected problem. "key" names the translated message to show.
export class AnalysisError extends Error {
  key: Key;
  constructor(key: Key, detail: string = key) {
    super(detail);
    this.key = key;
  }
}
