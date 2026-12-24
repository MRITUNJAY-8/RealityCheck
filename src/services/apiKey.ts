// The user's own Google key. It is kept encrypted on the phone (never in the
// code, never in the database) and is only sent to Google.
import * as SecureStore from 'expo-secure-store';

const NAME = 'gemini_api_key';

export const getApiKey = () => SecureStore.getItemAsync(NAME);
export const saveApiKey = (key: string) => SecureStore.setItemAsync(NAME, key.trim());
export const removeApiKey = () => SecureStore.deleteItemAsync(NAME);
