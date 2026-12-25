import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Button } from '../../components/Button';
import { PROXY_URL } from '../../config';
import { KeySetup } from '../../components/KeySetup';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import { sampleInvestigations } from '../../data/sampleInvestigations';
import { clearAllInvestigations, countInvestigations, restoreSamples } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import { useLanguage } from '../../i18n/LanguageContext';
import { getApiKey, removeApiKey } from '../../services/apiKey';
import { createStyles, useTheme, type ThemeChoice } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';
import { confirm, showError } from '../../utils/confirm';

const THEMES: ThemeChoice[] = ['dark', 'light', 'system'];

const loadHasKey = async () => !!(await getApiKey());

export default function SettingsScreen() {
  const styles = useStyles();
  const db = useSQLiteContext();
  const { choice, setChoice } = useTheme();
  const { t, info } = useLanguage();
  const { data: counts, reload } = useLoad(countInvestigations);
  const { data: hasKey, reload: reloadKey } = useLoad(loadHasKey);

  function removeKey() {
    confirm(t('keyRemove'), '', t('keyRemove'), t('cancel'), () => {
      removeApiKey().then(reloadKey).catch(showError);
    });
  }

  function clearHistory() {
    confirm(t('clear'), t('clearText'), t('delete'), t('cancel'), () => {
      clearAllInvestigations(db).then(reload).catch(showError);
    });
  }

  return (
    <Screen title={t('settings')}>
      <Section title={t('language')}>
        <Button label={`🌐 ${info.name}`} secondary onPress={() => router.push('/language')} />
      </Section>

      {/* With the middleman there is no key to manage, only the privacy note. */}
      {!!PROXY_URL && (
        <Section title="Gemini AI">
          <Paragraph>{t('keyPrivacy')}</Paragraph>
        </Section>
      )}
      {hasKey === false && <KeySetup onSaved={reloadKey} />}
      {!PROXY_URL && hasKey && (
        <Section title="Gemini AI">
          <Paragraph>{t('keyOn')}</Paragraph>
          <Button label={t('keyRemove')} secondary onPress={removeKey} />
        </Section>
      )}

      <Section title={t('theme')}>
        <View style={styles.row}>
          {THEMES.map((value) => (
            <Button key={value} label={t(value)} secondary={choice !== value} onPress={() => setChoice(value)} />
          ))}
        </View>
      </Section>

      <Section title={t('data')}>
        <Paragraph>{counts ? t('counts', counts.total) : t('loading')}</Paragraph>
        <Button
          label={t('restore')}
          secondary
          onPress={() => {
            restoreSamples(db, sampleInvestigations).then(reload).catch(showError);
          }}
        />
        <Button label={t('clear')} secondary onPress={clearHistory} />
      </Section>

      <Section title={t('about')}>
        <Button label={t('intro')} secondary onPress={() => router.push('/onboarding')} />
        <Paragraph>{t('aboutText')}</Paragraph>
        <Paragraph>RealityCheck {Constants.expoConfig?.version}</Paragraph>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(() => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
