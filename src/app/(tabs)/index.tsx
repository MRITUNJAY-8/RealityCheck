import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { MAX_CLAIM_LENGTH, validateClaim } from '../../analysis/text';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { InvestigationCard } from '../../components/InvestigationCard';
import { Logo } from '../../components/Logo';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import type { Db } from '../../database/db';
import { listInvestigations } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import { useLanguage } from '../../i18n/LanguageContext';
import { createStyles } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';

const loadRecent = async (db: Db) => (await listInvestigations(db)).slice(0, 3);

export default function HomeScreen() {
  const styles = useStyles();
  const { t } = useLanguage();
  const [claim, setClaim] = useState('');
  const [error, setError] = useState<'errShort' | 'errLong' | null>(null);
  const { data: recent } = useLoad(loadRecent);

  function investigate() {
    const problem = validateClaim(claim);
    setError(problem);
    if (!problem) router.push({ pathname: '/investigate', params: { claim } });
  }

  return (
    <Screen title=" ">
      <View style={styles.hero}>
        <Logo size={84} />
        <Text style={styles.name}>RealityCheck</Text>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </View>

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
      </View>

      <Section title={t('examples')}>
        {(['ex1', 'ex2', 'ex3'] as const).map((key) => (
          <Button key={key} label={t(key)} secondary onPress={() => setClaim(t(key))} />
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
  tagline: { color: colors.cyan, fontSize: 14, textAlign: 'center', lineHeight: 22 },
  console: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.violet,
    backgroundColor: colors.surface,
  },
}));
