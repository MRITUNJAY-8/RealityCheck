import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Button } from '../../components/Button';
import { KeySetup } from '../../components/KeySetup';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import { sampleInvestigations } from '../../data/sampleInvestigations';
import { clearAllInvestigations, countInvestigations, restoreSamples } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import { getApiKey, removeApiKey } from '../../services/apiKey';
import { createStyles, useTheme, type ThemeChoice } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';
import { confirm, showError } from '../../utils/confirm';

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'Match phone' },
];

const loadHasKey = async () => !!(await getApiKey());

export default function SettingsScreen() {
  const styles = useStyles();
  const db = useSQLiteContext();
  const { choice, setChoice } = useTheme();
  const { data: counts, reload } = useLoad(countInvestigations);
  const { data: hasKey, reload: reloadKey } = useLoad(loadHasKey);

  function removeKey() {
    confirm('Remove your key?', 'New claims cannot be checked until you add a key again.', 'Remove', () => {
      removeApiKey().then(reloadKey).catch(showError);
    });
  }

  function clearHistory() {
    confirm(
      'Clear all history?',
      'Every report on this phone, including saved ones and demonstrations, will be permanently deleted.',
      'Delete all',
      () => {
        clearAllInvestigations(db).then(reload).catch(showError);
      },
    );
  }

  return (
    <Screen title="Settings">
      {hasKey === false && <KeySetup onSaved={reloadKey} />}
      {hasKey && (
        <Section title="Automatic verdicts">
          <Paragraph>On. Your Google key is stored securely on this phone.</Paragraph>
          <Button label="Remove key" secondary onPress={removeKey} />
        </Section>
      )}

      <Section title="Theme">
        <View style={styles.row}>
          {THEMES.map(({ value, label }) => (
            <Button key={value} label={label} secondary={choice !== value} onPress={() => setChoice(value)} />
          ))}
        </View>
      </Section>

      <Section title="Your data">
        <Paragraph>
          {counts ? `${counts.total} reports on this phone, ${counts.saved} saved.` : 'Counting…'} Reports stay on this phone.
        </Paragraph>
        <Button
          label="Restore demonstrations"
          secondary
          onPress={() => {
            restoreSamples(db, sampleInvestigations).then(reload).catch(showError);
          }}
        />
        <Button label="Clear investigation history" secondary onPress={clearHistory} />
      </Section>

      <Section title="About RealityCheck">
        <Button label="Show introduction again" secondary onPress={() => router.push('/onboarding')} />
        <Paragraph>Don't just believe it. Investigate it.</Paragraph>
        <Paragraph>
          RealityCheck searches Wikipedia and research papers for a claim, then Google's Gemini AI reads what was found
          and gives a verdict. It can be wrong, so check the sources.
        </Paragraph>
        <Paragraph>Version {Constants.expoConfig?.version ?? 'unknown'}</Paragraph>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(() => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
