import { useState } from 'react';
import { Linking } from 'react-native';

import { useLanguage } from '../i18n/LanguageContext';
import { saveApiKey } from '../services/apiKey';
import { showError } from '../utils/confirm';
import { Button } from './Button';
import { Field } from './Field';
import { Paragraph, Section } from './Section';

// Explains how to get a free key, and saves it.
export function KeySetup({ onSaved }: { onSaved: () => void }) {
  const [key, setKey] = useState('');
  const { t } = useLanguage();

  return (
    <Section title={t('keyTitle')}>
      <Paragraph>{t('keyText')}</Paragraph>
      <Button label={t('keyGet')} secondary onPress={() => Linking.openURL('https://aistudio.google.com/apikey')} />
      <Field
        label={t('keyPaste')}
        value={key}
        onChangeText={setKey}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button
        label={t('keySave')}
        disabled={key.trim().length < 20}
        onPress={() => {
          saveApiKey(key).then(onSaved).catch(showError);
        }}
      />
      <Paragraph>{t('keyPrivacy')}</Paragraph>
    </Section>
  );
}
