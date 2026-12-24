import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Text } from 'react-native';

import { AI_LIMITATION } from '../../analysis/aiEngine';
import { Button } from '../../components/Button';
import { FadeIn } from '../../components/FadeIn';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import type { Db } from '../../database/db';
import { deleteInvestigation, getInvestigation, setSaved } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import type { Evidence } from '../../models/types';
import { assessmentStyle } from '../../theme/labels';
import { fontSize } from '../../theme/theme';
import { confirm, showError } from '../../utils/confirm';
import { createStyles, useColors } from '../../theme/ThemeContext';

// One line per item, or a fallback when the list is empty.
function List({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return <Paragraph>{empty}</Paragraph>;
  return items.map((text, index) => <Paragraph key={index}>• {text}</Paragraph>);
}

const titlesOf = (evidence: Evidence[], stance: Evidence['stance']) =>
  evidence.filter((e) => e.stance === stance).map((e) => `${e.title} (${e.source})`);

export default function ReportScreen() {
  const styles = useStyles();
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback((db: Db) => getInvestigation(db, Number(id)), [id]);
  const { data: report, failed, reload } = useLoad(load);
  const db = useSQLiteContext();

  if (!report) {
    const text = failed ? 'Could not load this report.' : report === null ? 'This report no longer exists.' : 'Loading…';
    return (
      <Screen>
        <Paragraph>{text}</Paragraph>
      </Screen>
    );
  }

  const { label, color: colorName } = assessmentStyle[report.assessment];
  const color = colors[colorName];

  const reportId = report.id;
  const isSaved = report.isSaved;

  function toggleSave() {
    setSaved(db, reportId, !isSaved).then(reload).catch(showError);
  }

  function remove() {
    confirm('Delete this report?', 'It will be permanently removed.', 'Delete', () => {
      deleteInvestigation(db, reportId)
        .then(() => router.back())
        .catch(showError);
    });
  }

  return (
    <Screen>
      <Text style={styles.badge}>
        {report.isSample
          ? 'DEMONSTRATION · PREPARED IN ADVANCE'
          : report.limitations.includes(AI_LIMITATION)
            ? 'AI-GENERATED · CHECK THE SOURCES'
            : 'YOUR OWN EVIDENCE · NOT VERIFIED'}
      </Text>
      <Text style={styles.claim}>{report.claim}</Text>
      <FadeIn delay={150}>
        <Text style={[styles.assessment, { color }]}>{label}</Text>
      </FadeIn>
      <Paragraph>{report.explanation}</Paragraph>

      <Section title="Supporting evidence">
        <List items={titlesOf(report.evidence, 'supporting')} empty="None found." />
      </Section>
      <Section title="Opposing evidence">
        <List items={titlesOf(report.evidence, 'opposing')} empty="None found." />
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
      <Button label={isSaved ? 'Remove from saved' : 'Save report'} secondary onPress={toggleSave} />
      <Button label="Delete report" secondary onPress={remove} />
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  badge: { color: colors.violet, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  claim: { color: colors.text, fontSize: 22, fontWeight: '700', lineHeight: 29 },
  assessment: { fontSize: fontSize.heading, fontWeight: '800' },
}));
