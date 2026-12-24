import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';

import { EvidenceCard } from '../../components/EvidenceCard';
import { FadeIn } from '../../components/FadeIn';
import { Screen } from '../../components/Screen';
import { Paragraph } from '../../components/Section';
import type { Db } from '../../database/db';
import { getInvestigation } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';

export default function EvidenceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback((db: Db) => getInvestigation(db, Number(id)), [id]);
  const { data: report, failed } = useLoad(load);

  return (
    <Screen>
      {failed && <Paragraph>Could not load the evidence.</Paragraph>}
      {report && (
        <Paragraph>
          {report.isSample
            ? 'Summaries prepared in advance for this demonstration. Open the links to check them.'
            : 'Entered by you. RealityCheck has not verified it.'}
        </Paragraph>
      )}
      {report?.evidence.map((item, index) => (
        <FadeIn key={index} delay={index * 90}>
          <EvidenceCard item={item} />
        </FadeIn>
      ))}
    </Screen>
  );
}
