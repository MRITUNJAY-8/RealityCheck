import { router } from 'expo-router';
import { useState } from 'react';

import { MAX_CLAIM_LENGTH, validateClaim } from '../../analysis/text';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { InvestigationCard } from '../../components/InvestigationCard';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import { listInvestigations } from '../../database/investigationRepository';
import type { Db } from '../../database/db';
import { useLoad } from '../../database/useLoad';

const EXAMPLES = [
  'Reading in dim light damages your eyesight.',
  'Drinking eight glasses of water a day is necessary.',
  'Charging a phone overnight ruins the battery.',
];

const loadRecent = async (db: Db) => (await listInvestigations(db)).slice(0, 3);

export default function HomeScreen() {
  const [claim, setClaim] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { data: recent } = useLoad(loadRecent);

  function investigate() {
    const problem = validateClaim(claim);
    setError(problem);
    if (!problem) router.push({ pathname: '/investigate', params: { claim } });
  }

  return (
    <Screen title="RealityCheck" subtitle="Don't just believe it. Investigate it.">
      <Paragraph>Enter a claim. RealityCheck searches for evidence and gives you a verdict with its sources.</Paragraph>
      <Field
        label="Which claim do you want to examine?"
        placeholder="Type or paste a claim"
        value={claim}
        onChangeText={(text) => {
          setClaim(text);
          setError(null);
        }}
        multiline
        maxLength={MAX_CLAIM_LENGTH}
      />
      {error && <Paragraph>{error}</Paragraph>}
      <Button label="Check this claim" onPress={investigate} />

      <Section title="Try an example">
        {EXAMPLES.map((example) => (
          <Button key={example} label={example} secondary onPress={() => setClaim(example)} />
        ))}
      </Section>

      <Section title="Recent investigations">
        {recent?.length === 0 && <Paragraph>None yet.</Paragraph>}
        {recent?.map((item) => <InvestigationCard key={item.id} item={item} />)}
      </Section>
    </Screen>
  );
}
