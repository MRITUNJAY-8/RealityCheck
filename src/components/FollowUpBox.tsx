import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Keyboard } from 'react-native';

import { askFollowUp } from '../analysis/assistant';
import { AnalysisError } from '../analysis/errors';
import { useLanguage } from '../i18n/LanguageContext';
import type { Key } from '../i18n/strings';
import type { Investigation } from '../models/types';
import { getApiKey } from '../services/apiKey';
import { useColors } from '../theme/ThemeContext';
import { Button } from './Button';
import { Field } from './Field';
import { Paragraph, Section } from './Section';

// Lets the user keep asking about a verdict.
export function FollowUpBox({ report }: { report: Investigation }) {
  const { t, info } = useLanguage();
  const colors = useColors();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState<Key | null>(null);
  const [busy, setBusy] = useState(false);

  async function ask(text: string) {
    if (busy || !text.trim()) return;
    Keyboard.dismiss();
    setBusy(true);
    setError(null);
    try {
      const key = await getApiKey();
      if (!key) return router.push('/settings');
      setAnswer(
        await askFollowUp(key, {
          claim: report.claim,
          verdict: report.assessment,
          explanation: `${report.explanation} ${report.reason ?? ''}`,
          question: text,
          language: info.english,
        }),
      );
    } catch (problem) {
      setError(problem instanceof AnalysisError ? problem.key : 'failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section title={`💬 ${t('askTitle')}`}>
      <Button label={`🧒 ${t('simple')}`} secondary disabled={busy} onPress={() => void ask('Explain this so a 10 year old understands.')} />
      <Field label={t('askHint')} value={question} onChangeText={setQuestion} maxLength={300} />
      <Button label={t('ask')} disabled={busy || !question.trim()} onPress={() => void ask(question)} />
      {busy && <ActivityIndicator color={colors.highlight} />}
      {error && <Paragraph>{t(error)}</Paragraph>}
      {!!answer && !busy && <Paragraph>{answer}</Paragraph>}
    </Section>
  );
}
