import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { Share } from 'react-native';

import { useLanguage } from '../i18n/LanguageContext';
import type { Investigation } from '../models/types';
import { isWebLink } from '../utils/links';
import { showError } from '../utils/confirm';
import { Button } from './Button';
import { Paragraph } from './Section';

// Read the verdict aloud, or share it with someone.
export function ReportActions({ report }: { report: Investigation }) {
  const { t, info, language } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const opinion = report.aiView ? `${t('aiViewTitle')}: ${t(`ai_${report.aiView}`)}` : '';
  const spoken = [t(report.assessment), report.explanation, opinion, report.reason].filter(Boolean).join('. ');

  useEffect(() => () => void Speech.stop(), []); // be quiet when the screen closes

  async function toggleSpeech() {
    if (speaking) {
      await Speech.stop();
      return setSpeaking(false);
    }
    const voices = await Speech.getAvailableVoicesAsync();
    // Some phones list no voices at all until first use, so only warn if others exist.
    if (voices.length && !voices.some((v) => v.language.toLowerCase().startsWith(language))) return setNoVoice(true);
    setSpeaking(true);
    const finished = () => setSpeaking(false);
    Speech.speak(spoken, { language: info.voice, onDone: finished, onStopped: finished, onError: finished });
  }

  function share() {
    const links = [...new Set(report.evidence.map((e) => e.url).filter((u): u is string => !!u && isWebLink(u)))];
    const message = [report.claim, spoken, t('limAi'), ...links.slice(0, 3), '— RealityCheck'].join('\n\n');
    Share.share({ message }).catch(showError);
  }

  return (
    <>
      <Button label={speaking ? `■  ${t('stop')}` : `▶  ${t('listen')}`} onPress={() => void toggleSpeech().catch(showError)} />
      {noVoice && <Paragraph>{t('noVoice')}</Paragraph>}
      <Button label={`↗  ${t('share')}`} secondary onPress={share} />
    </>
  );
}
