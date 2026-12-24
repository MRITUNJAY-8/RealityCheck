import { Alert } from 'react-native';

// A pop-up that runs "onYes" only if the user agrees to something irreversible.
export function confirm(title: string, message: string, action: string, onYes: () => void) {
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onYes },
  ]);
}

export function showError(error: unknown) {
  console.error(error);
  Alert.alert('Something went wrong', 'Please try again.');
}
