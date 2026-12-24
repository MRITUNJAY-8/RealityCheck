import { useState } from 'react';
import { Linking } from 'react-native';

import { saveApiKey } from '../services/apiKey';
import { showError } from '../utils/confirm';
import { Button } from './Button';
import { Field } from './Field';
import { Paragraph, Section } from './Section';

// Explains how to get a free key, and saves it.
export function KeySetup({ onSaved }: { onSaved: () => void }) {
  const [key, setKey] = useState('');

  return (
    <Section title="Turn on automatic verdicts">
      <Paragraph>
        RealityCheck uses Google's free Gemini AI. Create your own free key (you must be 18 or older), then paste it
        here. You only do this once.
      </Paragraph>
      <Button label="1. Get a free key" secondary onPress={() => Linking.openURL('https://aistudio.google.com/apikey')} />
      <Field
        label="2. Paste your key"
        value={key}
        onChangeText={setKey}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button
        label="3. Save key"
        disabled={key.trim().length < 20}
        onPress={() => {
          saveApiKey(key).then(onSaved).catch(showError);
        }}
      />
      <Paragraph>
        Your claims are sent to Google, Wikipedia and Europe PMC. On the free plan Google may use and review what is
        sent, so never enter personal or private information.
      </Paragraph>
    </Section>
  );
}
