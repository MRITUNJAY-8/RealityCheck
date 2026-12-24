import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';

import { readClaimFromImage } from '../analysis/assistant';
import { AnalysisError } from '../analysis/errors';
import { useLanguage } from '../i18n/LanguageContext';
import type { Key } from '../i18n/strings';
import { getApiKey } from '../services/apiKey';
import { Button } from './Button';
import { Paragraph } from './Section';

// Pick a screenshot of a forwarded message; the AI reads the claim in it.
export function ImageClaimButton({ onClaim }: { onClaim: (claim: string) => void }) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);

  async function pick() {
    setError(null);
    try {
      const key = await getApiKey();
      if (!key) return router.push('/settings');
      // Android's own photo picker: the app only sees the one picture you choose.
      const result = await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.5 });
      const picked = result.assets?.[0];
      if (result.canceled || !picked?.base64) return;
      setBusy(true);
      const claim = await readClaimFromImage(key, { data: picked.base64, mimeType: picked.mimeType ?? 'image/jpeg' });
      if (claim) onClaim(claim);
      else setError('noClaim');
    } catch (problem) {
      setError(problem instanceof AnalysisError ? problem.key : 'failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button label={`🖼  ${t(busy ? 'thinking' : 'fromImage')}`} secondary disabled={busy} onPress={() => void pick()} />
      {error && <Paragraph>{t(error)}</Paragraph>}
    </>
  );
}
