import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import type { Db } from '../../database/db';
import { getInvestigation } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import type { Evidence } from '../../models/types';
import { assessmentStyle } from '../../theme/labels';
import { colors, fontSize } from '../../theme/theme';

// One line per item, or a fallback when the list is empty.
function List({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return <Paragraph>{empty}</Paragraph>;
  return items.map((text, index) => <Paragraph key={index}>• {text}</Paragraph>);
}

const titlesOf = (evidence: Evidence[], stance: Evidence['stance']) =>
  evidence.filter((e) => e.stance === stance).map((e) => `${e.title} (${e.source})`);

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback((db: Db) => getInvestigation(db, Number(id)), [id]);
  const { data: report, failed } = useLoad(load);

  if (!report) {
    const text = failed ? 'Could not load this report.' : report === null ? 'This report no longer exists.' : 'Loading…';
    return (
      <Screen>
        <Paragraph>{text}</Paragraph>
      </Screen>
    );
  }

  const { label, color } = assessmentStyle[report.assessment];

  return (
    <Screen>
      <Text style={styles.badge}>
        {report.isSample ? 'DEMONSTRATION · PREPARED IN ADVANCE' : 'RULE-BASED ANALYSIS · NOT INDEPENDENTLY VERIFIED'}
      </Text>
      <Text style={styles.claim}>{report.claim}</Text>
      <Text style={[styles.assessment, { color }]}>{label}</Text>
      <Paragraph>{report.explanation}</Paragraph>

      <Section title="Supporting evidence">
        <List items={titlesOf(report.evidence, 'supporting')} empty="None added." />
      </Section>
      <Section title="Opposing evidence">
        <List items={titlesOf(report.evidence, 'opposing')} empty="None added." />
      </Section>
      {report.evidence.length > 0 && (
        <Button label={`Explore evidence (${report.evidence.length})`} onPress={() => router.push(`/evidence/${id}`)} />
      )}
      <Section title="Uncertainties">
        <List items={report.uncertainties} empty="None noted." />
      </Section>
      <Section title="Important limitations">
        <List items={report.limitations} empty="None noted." />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { color: colors.violet, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  claim: { color: colors.text, fontSize: 22, fontWeight: '700', lineHeight: 29 },
  assessment: { fontSize: fontSize.heading, fontWeight: '800' },
});
