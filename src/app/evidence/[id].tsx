import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';

import { EvidenceCard } from '../../components/EvidenceCard';
import { FadeIn } from '../../components/FadeIn';
import { Screen } from '../../components/Screen';
import { Paragraph } from '../../components/Section';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Db } from '../../database/db';
import { getInvestigation } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';

export default function EvidenceScreen() {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback((db: Db) => getInvestigation(db, Number(id)), [id]);
  const { data: report, failed } = useLoad(load);

  return (
    <Screen>
      {failed && <Paragraph>{t('failed')}</Paragraph>}
      {report && <Paragraph>{t('evidenceNote')}</Paragraph>}
      {report?.evidence.map((item, index) => (
        <FadeIn key={index} delay={index * 90}>
          <EvidenceCard item={item} />
        </FadeIn>
      ))}
    </Screen>
  );
}
