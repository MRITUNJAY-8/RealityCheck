import { Pressable, Text } from 'react-native';

import { fontSize, radius, spacing } from '../theme/theme';
import { createStyles } from '../theme/ThemeContext';

type ButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean; // outlined instead of filled
  disabled?: boolean;
};

export function Button({ label, onPress, secondary, disabled }: ButtonProps) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, secondary && styles.secondary, (pressed || disabled) && styles.faded]}>
      <Text style={[styles.label, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
  button: { backgroundColor: colors.blue, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.violet },
  faded: { opacity: 0.6 },
  label: { color: colors.onAccent, fontSize: fontSize.body, fontWeight: '700' },
  secondaryLabel: { color: colors.text },
}));
