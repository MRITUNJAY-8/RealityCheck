import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Text, View } from 'react-native';

import { Button } from '../components/Button';
import { LanguagePicker } from '../components/LanguagePicker';
import { Logo } from '../components/Logo';
import { Screen } from '../components/Screen';
import { getSetting, setSetting } from '../database/settingsRepository';
import { useLanguage } from '../i18n/LanguageContext';
import { createStyles } from '../theme/ThemeContext';
import { spacing } from '../theme/theme';

// Shown on first launch: pick the language before anything else.
export default function LanguageScreen() {
  const styles = useStyles();
  const db = useSQLiteContext();
  const { language, setLanguage, t } = useLanguage();

  async function done() {
    setLanguage(language); // saves it, even if the default was kept
    if ((await getSetting(db, 'onboarded')) === 'yes') return router.back();
    router.replace('/onboarding');
  }

  return (
    <Screen title=" ">
      <View style={styles.header}>
        <Logo size={110} />
        <Text style={styles.title}>{t('chooseLanguage')}</Text>
      </View>
      {/* Next stays above the long list, so there is no need to scroll to the end. */}
      <Button label={t('next')} onPress={() => void done().catch(() => setSetting(db, 'language', language))} />
      <LanguagePicker />
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  header: { alignItems: 'center', gap: spacing.md, paddingBottom: spacing.md },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
}));
