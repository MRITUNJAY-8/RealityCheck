// The user's own Google key. It is kept encrypted on the phone (never in the
// code, never in the database) and is only sent to Google.
import * as SecureStore from 'expo-secure-store';

import { PROXY_URL } from '../config';

const NAME = 'gemini_api_key';

// With a middleman, users need no key: this placeholder is never sent anywhere.
export const getApiKey = async () => (PROXY_URL ? 'middleman' : SecureStore.getItemAsync(NAME));
export const saveApiKey = (key: string) => SecureStore.setItemAsync(NAME, key.trim());
export const removeApiKey = () => SecureStore.deleteItemAsync(NAME);
