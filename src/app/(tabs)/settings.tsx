import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { Paragraph, Section } from '../../components/Section';
import { sampleInvestigations } from '../../data/sampleInvestigations';
import { clearAllInvestigations, countInvestigations, restoreSamples } from '../../database/investigationRepository';
import { useLoad } from '../../database/useLoad';
import { createStyles, useTheme, type ThemeChoice } from '../../theme/ThemeContext';
import { spacing } from '../../theme/theme';
import { confirm, showError } from '../../utils/confirm';

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'Match phone' },
];

export default function SettingsScreen() {
  const styles = useStyles();
  const db = useSQLiteContext();
  const { choice, setChoice } = useTheme();
  const { data: counts, reload } = useLoad(countInvestigations);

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
      <Section title="Theme">
        <View style={styles.row}>
          {THEMES.map(({ value, label }) => (
            <Button key={value} label={label} secondary={choice !== value} onPress={() => setChoice(value)} />
          ))}
        </View>
      </Section>

      <Section title="Your data">
        <Paragraph>
          {counts ? `${counts.total} reports on this phone, ${counts.saved} saved.` : 'Counting…'} Nothing is uploaded.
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
          RealityCheck helps you organize and weigh the evidence behind a claim using simple rules. It does not search
          the internet, verify sources or use AI.
        </Paragraph>
        <Paragraph>Version {Constants.expoConfig?.version ?? 'unknown'}</Paragraph>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(() => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
