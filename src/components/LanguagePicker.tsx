import { useState } from 'react';
import { View } from 'react-native';

import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES } from '../i18n/strings';
import { spacing } from '../theme/theme';
import { Button } from './Button';
import { Field } from './Field';

// One button per language, each written in its own script, with a search box.
export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage();
  const [search, setSearch] = useState('');
  const wanted = search.trim().toLowerCase();
  const shown = LANGUAGES.filter((item) => `${item.name} ${item.english}`.toLowerCase().includes(wanted));

  return (
    <View style={{ gap: spacing.md }}>
      <Field label={t('search')} value={search} onChangeText={setSearch} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {shown.map((item) => (
          <View key={item.code} style={{ width: '46%', flexGrow: 1 }}>
            <Button label={item.name} secondary={language !== item.code} onPress={() => setLanguage(item.code)} />
          </View>
        ))}
      </View>
    </View>
  );
}
