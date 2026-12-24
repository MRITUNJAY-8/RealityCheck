import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { createAiEngine } from '../analysis/aiEngine';
import { AnalysisError } from '../analysis/errors';
import type { AnalysisStage } from '../analysis/types';
import { Button } from '../components/Button';
import { FadeIn } from '../components/FadeIn';
import { KeySetup } from '../components/KeySetup';
import { Screen } from '../components/Screen';
import { Paragraph } from '../components/Section';
import { getApiKey } from '../services/apiKey';
import { runInvestigation } from '../services/investigationService';
import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, spacing } from '../theme/theme';

export default function InvestigateScreen() {
  const styles = useStyles();
  const colors = useColors();
  const { claim } = useLocalSearchParams<{ claim: string }>();
  const db = useSQLiteContext();
  const [stages, setStages] = useState<AnalysisStage[]>([]);
  const [needsKey, setNeedsKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Remembers whether this screen is still open, and whether a run is in progress.
  const isOpen = useRef(true);
  const busy = useRef(false);

  const start = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setStages([]);
    try {
      const key = await getApiKey();
      setNeedsKey(!key);
      if (!key) return;
      const id = await runInvestigation(db, createAiEngine(key), claim, (stage) =>
        setStages((previous) => [...previous, stage]),
      );
      if (isOpen.current) router.replace(`/report/${id}`);
    } catch (problem) {
      console.warn('Investigation failed', problem);
      setError(problem instanceof AnalysisError ? problem.message : 'Something went wrong. Please try again.');
    } finally {
      busy.current = false;
    }
  }, [db, claim]);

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
      {stages.map((stage) => (
        <FadeIn key={stage.title}>
          <View style={styles.stage}>
            <Text style={styles.stageTitle}>{stage.title}</Text>
            <Paragraph>{stage.detail}</Paragraph>
          </View>
        </FadeIn>
      ))}
      {!needsKey && !error && <ActivityIndicator size="large" color={colors.blue} />}
      {error && (
        <>
          <Text style={styles.error}>{error}</Text>
          <Button label="Try again" onPress={start} />
          <Button label="Open Settings" secondary onPress={() => router.dismissTo('/settings')} />
        </>
      )}
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  claim: { color: colors.text, fontSize: 22, fontWeight: '700', lineHeight: 29 },
  stage: { gap: spacing.xs },
  stageTitle: { color: colors.blue, fontSize: fontSize.heading, fontWeight: '700' },
  error: { color: colors.amber, fontSize: fontSize.body, lineHeight: 22 },
}));
