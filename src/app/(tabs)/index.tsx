import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Text, View } from 'react-native';

import { MAX_CLAIM_LENGTH, validateClaim } from '../../analysis/text';
import { Button } from '../../components/Button';
import { ImageClaimButton } from '../../components/ImageClaimButton';
import { Field } from '../../components/Field';
import { InvestigationCard } from '../../components/InvestigationCard';
import { Logo } from '../../components/Logo';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import type { Db } from '../../database/db';
import { listInvestigations } from '../../database/investigationRepository';
import { getSetting } from '../../database/settingsRepository';
import { useLoad } from '../../database/useLoad';
import { useLanguage } from '../../i18n/LanguageContext';
import { createStyles } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { level, readScore } from '../../utils/score';

const MYTHS = [
  { icon: '🩺', name: 'catHealth', keys: ['m1', 'm2'] },
  { icon: '🔭', name: 'catScience', keys: ['m3', 'm4'] },
  { icon: '🍎', name: 'catFood', keys: ['m5', 'm6'] },
  { icon: '🔮', name: 'catBelief', keys: ['m7', 'm8'] },
] as const;
const ALL_MYTHS = MYTHS.flatMap((group) => [...group.keys]);

const loadScore = async (db: Db) => readScore(await getSetting(db, 'score'));
const loadRecent = async (db: Db) => (await listInvestigations(db)).slice(0, 3);

export default function HomeScreen() {
  const styles = useStyles();
  const { t } = useLanguage();
  const [claim, setClaim] = useState('');
  const [error, setError] = useState<'errShort' | 'errLong' | null>(null);
  const { data: recent } = useLoad(loadRecent);
  const { data: score } = useLoad(loadScore);
  const [category, setCategory] = useState(0);
  // A different myth every day.
  const today = ALL_MYTHS[Math.floor(Date.now() / 86_400_000) % ALL_MYTHS.length];

  // Put the keyboard away so the result is not hidden behind it.
  const open = (text: string) => {
    Keyboard.dismiss();
    router.push({ pathname: '/investigate', params: { claim: text } });
  };

  function investigate() {
    const problem = validateClaim(claim);
    setError(problem);
    if (problem) return;
    open(claim);
    setClaim(''); // the box is empty again when the user comes back
  }

  return (
    <Screen title=" ">
      <View style={styles.hero}>
        <Logo size={84} />
        <Text style={styles.name}>RealityCheck</Text>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </View>

      {score && (
        <View style={styles.score}>
          <Text style={styles.level}>🏆 {t(level(score.right))}</Text>
          <Text style={styles.points}>{t('score', score.right)}</Text>
        </View>
      )}

      <View style={styles.console}>
        <Field
          label={t('claimLabel')}
          placeholder={t('claimHint')}
          value={claim}
          onChangeText={(text) => {
            setClaim(text);
            setError(null);
          }}
          multiline
          maxLength={MAX_CLAIM_LENGTH}
        />
        {error && <Paragraph>{t(error)}</Paragraph>}
        <Button label={t('check')} onPress={investigate} />
        <ImageClaimButton
          onClaim={(text) => {
            setClaim(text);
            setError(null);
          }}
        />
        {/* Below the other buttons, so they do not move while the user types. */}
        {!!claim && <Button label={`✕  ${t('erase')}`} secondary onPress={() => setClaim('')} />}
      </View>

      <Section title={`🔥 ${t('mythDay')}`}>
        <Button label={t(today)} onPress={() => open(t(today))} />
      </Section>

      <Section title={t('mythsTitle')}>
        <View style={styles.chips}>
          {MYTHS.map((group, index) => (
            <Button
              key={group.name}
              label={`${group.icon} ${t(group.name)}`}
              secondary={category !== index}
              onPress={() => setCategory(index)}
            />
          ))}
        </View>
        {MYTHS[category].keys.map((key) => (
          <Button key={key} label={t(key)} secondary onPress={() => open(t(key))} />
        ))}
      </Section>

      <Section title={t('recent')}>
        {recent?.length === 0 && <Paragraph>{t('none')}</Paragraph>}
        {recent?.map((item) => <InvestigationCard key={item.id} item={item} />)}
      </Section>
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  hero: { alignItems: 'center', gap: spacing.sm },
  name: { color: colors.text, fontSize: 34, fontWeight: '900' },
  tagline: { color: colors.highlight, fontSize: 14, textAlign: 'center', lineHeight: 22 },
  score: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  level: { color: colors.amber, fontWeight: '800', fontSize: 15 },
  points: { color: colors.textMuted, fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  console: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
}));
