import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { ruleBasedEngine } from '../analysis/ruleBasedEngine';
import type { AnalysisStage } from '../analysis/types';
import { Button } from '../components/Button';
import { EvidenceCard } from '../components/EvidenceCard';
import { FadeIn } from '../components/FadeIn';
import { Field } from '../components/Field';
import { Screen } from '../components/Screen';
import { Paragraph, Section } from '../components/Section';
import type { Evidence, Stance } from '../models/types';
import { runInvestigation } from '../services/investigationService';
import { stanceStyle } from '../theme/labels';
import { fontSize, spacing } from '../theme/theme';
import { emptyDraft, isDraftEmpty, readDraft } from '../utils/evidenceForm';
import { createStyles } from '../theme/ThemeContext';

const STANCES: Stance[] = ['supporting', 'opposing', 'neutral'];
const STEP_DELAY_MS = 450;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function InvestigateScreen() {
  const styles = useStyles();
  const { claim } = useLocalSearchParams<{ claim: string }>();
  const db = useSQLiteContext();
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [message, setMessage] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [stages, setStages] = useState<AnalysisStage[]>([]);

  // Remembers whether this screen is still open while we wait.
  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  function addEvidence() {
    const result = readDraft(draft);
    if ('error' in result) return setMessage(result.error);
    setEvidence([...evidence, result.evidence]);
    setDraft(emptyDraft);
    setMessage(null);
  }

  async function analyze() {
    if (!isDraftEmpty(draft)) {
      return setMessage('You have unfinished evidence. Tap "Add evidence" or clear the boxes first.');
    }
    setRunning(true);
    setMessage(null);
    try {
      const { id, result } = await runInvestigation(db, ruleBasedEngine, { claim, evidence });
      // The analysis is instant; the steps appear one by one so you can read them.
      for (let i = 1; i <= result.stages.length && isOpen.current; i++) {
        setStages(result.stages.slice(0, i));
        await pause(STEP_DELAY_MS);
      }
      if (isOpen.current) router.replace(`/report/${id}`);
    } catch (error) {
      console.error('Investigation failed', error);
      setMessage('Something went wrong. Your claim was not saved.');
      setRunning(false);
    }
  }

  if (running) {
    return (
      <Screen>
        <Text style={styles.claim}>{claim}</Text>
        {stages.map((stage) => (
          <FadeIn key={stage.title}>
            <View style={styles.stage}>
              <Text style={styles.stageTitle}>✓ {stage.title}</Text>
              <Paragraph>{stage.detail}</Paragraph>
            </View>
          </FadeIn>
        ))}
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.claim}>{claim}</Text>
      <Paragraph>
        RealityCheck does not search the internet. Add what you have found, or analyze with no evidence.
      </Paragraph>

      {evidence.map((item, index) => (
        <View key={index} style={styles.added}>
          <EvidenceCard item={item} />
          <Button label="Remove" secondary onPress={() => setEvidence(evidence.filter((_, i) => i !== index))} />
        </View>
      ))}

      <Section title="Add evidence">
        <Field label="Title" value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} />
        <Field
          label="Source (who published it)"
          value={draft.source}
          onChangeText={(source) => setDraft({ ...draft, source })}
        />
        <Field
          label="What does it say?"
          value={draft.description}
          onChangeText={(description) => setDraft({ ...draft, description })}
          multiline
        />
        <Field
          label="Link (optional)"
          value={draft.url}
          onChangeText={(url) => setDraft({ ...draft, url })}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        <Paragraph>Compared with the claim, this evidence is:</Paragraph>
        <View style={styles.stances}>
          {STANCES.map((stance) => (
            <View key={stance} style={styles.stanceButton}>
              <Button
                label={stanceStyle[stance].label}
                secondary={draft.stance !== stance}
                onPress={() => setDraft({ ...draft, stance })}
              />
            </View>
          ))}
        </View>
        <Button label="Add evidence" secondary onPress={addEvidence} />
      </Section>

      {message && <Text style={styles.message}>{message}</Text>}
      <Button label={`Analyze (${evidence.length} added)`} onPress={analyze} />
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  claim: { color: colors.text, fontSize: 22, fontWeight: '700', lineHeight: 29 },
  added: { gap: spacing.sm },
  stances: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stanceButton: { flexGrow: 1 },
  stage: { gap: spacing.xs },
  stageTitle: { color: colors.blue, fontSize: fontSize.heading, fontWeight: '700' },
  message: { color: colors.amber, fontSize: fontSize.body },
}));
