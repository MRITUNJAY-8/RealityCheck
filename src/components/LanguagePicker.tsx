import { View } from 'react-native';

import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES } from '../i18n/strings';
import { spacing } from '../theme/theme';
import { Button } from './Button';

// One button per language, each written in its own script.
export function LanguagePicker() {
  const { language, setLanguage } = useLanguage();

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
      {LANGUAGES.map((item) => (
        <View key={item.code} style={{ width: '46%', flexGrow: 1 }}>
          <Button label={item.name} secondary={language !== item.code} onPress={() => setLanguage(item.code)} />
        </View>
      ))}
    </View>
  );
}
