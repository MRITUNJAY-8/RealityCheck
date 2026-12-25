import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { createAiEngine } from '../analysis/aiEngine';
import { AnalysisError } from '../analysis/errors';
import { cleanClaim } from '../analysis/text';
import type { AnalysisStage } from '../analysis/types';
import { Button } from '../components/Button';
import { FadeIn } from '../components/FadeIn';
import { KeySetup } from '../components/KeySetup';
import { Scanner } from '../components/Scanner';
import { Screen } from '../components/Screen';
import { Paragraph, Section } from '../components/Section';
import { useLanguage } from '../i18n/LanguageContext';
import type { Key } from '../i18n/strings';
import type { Db } from '../database/db';
import { findEarlierReport, getInvestigation } from '../database/investigationRepository';
import { getSetting, setSetting } from '../database/settingsRepository';
import { getApiKey } from '../services/apiKey';
import { runInvestigation } from '../services/investigationService';
import { createStyles } from '../theme/ThemeContext';
import { fontSize, spacing } from '../theme/theme';
import { addResult, judgeGuess, readScore, type Guess } from '../utils/score';

// Updates the score if a guess was made. Returns "yes", "no" or "" for the report.
async function recordGuess(db: Db, id: number, guess: Guess | null): Promise<string> {
  if (!guess) return '';
  const report = await getInvestigation(db, id);
  const won = report && judgeGuess(guess, report.assessment);
  if (won === null || won === undefined) return '';
  const score = readScore(await getSetting(db, 'score'));
  await setSetting(db, 'score', JSON.stringify(addResult(score, won)));
  return won ? 'yes' : 'no';
}

export default function InvestigateScreen() {
  const styles = useStyles();
  const { claim, fresh } = useLocalSearchParams<{ claim: string; fresh?: string }>();
  const db = useSQLiteContext();
  const [stages, setStages] = useState<AnalysisStage[]>([]);
  const [needsKey, setNeedsKey] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const { t, info } = useLanguage();
  // Keep the newest translations without restarting a search that is running.
  const language = useRef({ t, info });
  language.current = { t, info };

  // Remembers whether this screen is still open, and whether a run is in progress.
  const isOpen = useRef(true);
  const busy = useRef(false);
  const [guess, setGuess] = useState<Guess | null>(null);
  const guessRef = useRef<Guess | null>(null); // the newest guess, for the running search

  const start = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setStages([]);
    try {
      const { t: say, info: chosen } = language.current;
      // Checked before? Show that answer at once, unless a fresh check was asked for.
      const earlier = fresh ? null : await findEarlierReport(db, cleanClaim(claim), chosen.english);
      if (earlier) {
        if (isOpen.current) router.replace({ pathname: '/report/[id]', params: { id: String(earlier) } });
        return;
      }
      const key = await getApiKey();
      setNeedsKey(!key);
      if (!key) return;
      const engine = createAiEngine(key, {
        language: chosen.english,
        noArticles: say('noArticles'),
        notBacked: say('notBacked'),
      });
      const id = await runInvestigation(
        db,
        engine,
        claim,
        (stage) => setStages((previous) => [...previous, stage]),
        chosen.english,
      );
      const won = await recordGuess(db, id, guessRef.current);
      if (isOpen.current) router.replace({ pathname: '/report/[id]', params: { id: String(id), won } });
    } catch (problem) {
      console.warn('Investigation failed', problem);
      setError(problem instanceof AnalysisError ? problem.key : 'failed');
    } finally {
      busy.current = false;
    }
  }, [db, claim, fresh]);

  // Start as soon as the screen opens: the user just gives a claim.
  useEffect(() => {
    isOpen.current = true;
    start();
    return () => {
      isOpen.current = false;
    };
  }, [start]);

  return (
    <Screen>
      <Text style={styles.claim}>{claim}</Text>
      {needsKey && <KeySetup onSaved={start} />}
      {!needsKey && !error && <Scanner />}
      {!needsKey && !error && (
        <Section title={`🤔 ${t('guessTitle')}`}>
          {(['true', 'false'] as const).map((value) => (
            <Button
              key={value}
              label={t(value === 'true' ? 'guessTrue' : 'guessFalse')}
              secondary={guess !== value}
              onPress={() => {
                guessRef.current = value;
                setGuess(value);
              }}
            />
          ))}
        </Section>
      )}
      {stages.map((stage, index) => (
        <FadeIn key={index}>
          <View style={styles.stage}>
            <Text style={styles.stageTitle}>{t(stage.id, stage.count)}</Text>
            {stage.detail && <Paragraph>{stage.detail}</Paragraph>}
          </View>
        </FadeIn>
      ))}
      {error && (
        <>
          <Text style={styles.error}>{t(error)}</Text>
          <Button label={t('retry')} onPress={start} />
          <Button label={t('openSettings')} secondary onPress={() => router.dismissTo('/settings')} />
        </>
      )}
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  claim: { color: colors.text, fontSize: 22, fontWeight: '700', lineHeight: 29 },
  stage: { gap: spacing.xs },
  stageTitle: { color: colors.highlight, fontSize: fontSize.heading, fontWeight: '700' },
  error: { color: colors.amber, fontSize: fontSize.body, lineHeight: 22 },
}));
