import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, radius, spacing } from '../theme/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean; // outlined instead of filled
  disabled?: boolean;
};

export function Button({ label, onPress, secondary, disabled }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, secondary && styles.secondary, (pressed || disabled) && styles.faded]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: colors.blue, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.violet },
  faded: { opacity: 0.6 },
  label: { color: colors.text, fontSize: fontSize.body, fontWeight: '700' },
});
