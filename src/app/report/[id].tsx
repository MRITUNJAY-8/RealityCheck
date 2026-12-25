import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Text, View } from 'react-native';

import { AI_LIMITATION } from '../../analysis/aiEngine';
import { EvidenceMeter } from '../../components/EvidenceMeter';
import { FollowUpBox } from '../../components/FollowUpBox';
import { ReportActions } from '../../components/ReportActions';
import { VerdictBadge } from '../../components/VerdictBadge';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/Button';
import { FadeIn } from '../../components/FadeIn';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import type { Db } from '../../database/db';
import { deleteInvestigation, getInvestigation, setSaved } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import type { Evidence } from '../../models/types';
import { fontSize, radius, spacing } from '../../theme/theme';
import { confirm, showError } from '../../utils/confirm';
import { sourceName } from '../../utils/sourceName';
import { createStyles } from '../../theme/ThemeContext';

// One line per item, or a fallback when the list is empty.
function List({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return <Paragraph>{empty}</Paragraph>;
  return items.map((text, index) => <Paragraph key={index}>• {text}</Paragraph>);
}

const titlesOf = (evidence: Evidence[], stance: Evidence['stance']) =>
  evidence.filter((e) => e.stance === stance);

export default function ReportScreen() {
  const styles = useStyles();
  const { t } = useLanguage();
  const { id, won } = useLocalSearchParams<{ id: string; won?: string }>();
  const load = useCallback((db: Db) => getInvestigation(db, Number(id)), [id]);
  const { data: report, failed, reload } = useLoad(load);
  const db = useSQLiteContext();

  if (!report) {
    return (
      <Screen>
        <Paragraph>{t(failed ? 'failed' : report === null ? 'gone' : 'loading')}</Paragraph>
      </Screen>
    );
  }

  const reportId = report.id;
  const describe = (e: Evidence) => `${e.title} (${sourceName(e.source, t)})`;
  const isSaved = report.isSaved;
  const isAi = report.limitations.includes(AI_LIMITATION);
  // AI reports keep fixed English notes in the database; show them translated.
  const limitations = isAi ? [t('limAi'), t('limSources'), t('limExtracts')] : report.limitations;

  function toggleSave() {
    setSaved(db, reportId, !isSaved).then(reload).catch(showError);
  }

  function remove() {
    confirm(t('deleteTitle'), t('deleteText'), t('delete'), t('cancel'), () => {
      deleteInvestigation(db, reportId)
        .then(() => router.back())
        .catch(showError);
    });
  }

  return (
    <Screen>
      {(report.isSample || isAi) && <Text style={styles.badge}>{t(report.isSample ? 'demo' : 'aiBadge')}</Text>}
      <Text style={styles.claim}>{report.claim}</Text>
      {!!won && <Text style={styles.guess}>{t(won === 'yes' ? 'guessRight' : 'guessWrong')}</Text>}
      <FadeIn delay={150}>
        <VerdictBadge assessment={report.assessment} />
      </FadeIn>
      <Text style={styles.explanation}>{report.explanation}</Text>
      {!!report.aiView && (
        <View style={styles.opinion}>
          <Text style={styles.opinionTitle}>🧠 {t('aiViewTitle')}</Text>
          <Text style={styles.opinionValue}>{t(`ai_${report.aiView}`)}</Text>
          <Paragraph>{t('aiViewNote')}</Paragraph>
        </View>
      )}
      {report.reason && (
        <View style={styles.why}>
          <Text style={styles.whyTitle}>💡 {t('why')}</Text>
          <Text style={styles.explanation}>{report.reason}</Text>
          <Paragraph>{t('whyNote')}</Paragraph>
        </View>
      )}
      <ReportActions report={report} />
      {!report.isSample && <FollowUpBox report={report} />}

      {report.evidence.length > 0 && (
        <Section title={t('balance')}>
          <EvidenceMeter evidence={report.evidence} />
        </Section>
      )}
      <Section title={t('supporting')}>
        <List items={titlesOf(report.evidence, 'supporting').map(describe)} empty={t('noneFound')} />
      </Section>
      <Section title={t('opposing')}>
        <List items={titlesOf(report.evidence, 'opposing').map(describe)} empty={t('noneFound')} />
      </Section>
      {report.evidence.length > 0 && (
        <Button label={`${t('explore')} (${report.evidence.length})`} onPress={() => router.push(`/evidence/${id}`)} />
      )}
      {report.uncertainties.length > 0 && (
        <Section title={t('uncertainties')}>
          <List items={report.uncertainties} empty="" />
        </Section>
      )}
      <Section title={t('limitations')}>
        <List items={limitations} empty={t('noneFound')} />
      </Section>
      {!!report.related?.length && (
        <Section title={`🔎 ${t('related')}`}>
          {report.related.map((claim) => (
            <Button
              key={claim}
              label={claim}
              secondary
              onPress={() => router.push({ pathname: '/investigate', params: { claim } })}
            />
          ))}
        </Section>
      )}
      {!report.isSample && (
        <Button
          label={`↻  ${t('again')}`}
          secondary
          onPress={() => router.replace({ pathname: '/investigate', params: { claim: report.claim, fresh: '1' } })}
        />
      )}
      <Button label={t(isSaved ? 'unsave' : 'save')} secondary onPress={toggleSave} />
      <Button label={t('delete')} secondary onPress={remove} />
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  guess: { color: colors.amber, fontSize: fontSize.heading, fontWeight: '800', textAlign: 'center' },
  badge: { color: colors.accent, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  claim: { color: colors.text, fontSize: 22, fontWeight: '700', lineHeight: 32, textAlign: 'center' },
  explanation: { color: colors.text, fontSize: fontSize.body + 1, lineHeight: 27 },
  why: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.highlight,
    backgroundColor: colors.surface,
  },
  opinion: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.amber,
    backgroundColor: colors.surface,
  },
  opinionTitle: { color: colors.amber, fontSize: fontSize.body, fontWeight: '800' },
  opinionValue: { color: colors.text, fontSize: 22, fontWeight: '800' },
  whyTitle: { color: colors.highlight, fontSize: fontSize.heading, fontWeight: '800' },
}));
