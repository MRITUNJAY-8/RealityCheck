import type { Key } from '../i18n/strings';

// Show a general word for encyclopedia sources. The link still leads to the page.
export const sourceName = (source: string, t: (key: Key) => string) =>
  source === 'Wikipedia' ? t('encyclopedia') : source;
