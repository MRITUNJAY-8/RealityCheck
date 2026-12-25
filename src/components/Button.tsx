import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text } from 'react-native';

import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, radius, spacing } from '../theme/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean; // glass instead of glowing
  disabled?: boolean;
};

export function Button({ label, onPress, secondary, disabled }: ButtonProps) {
  const styles = useStyles();
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [!secondary && styles.glow, (pressed || disabled) && styles.pressed]}>
      {secondary ? (
        <Text style={[styles.label, styles.glass]}>{label}</Text>
      ) : (
        <LinearGradient colors={[colors.primary, colors.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.fill}>
          <Text style={[styles.label, { color: colors.onAccent }]}>{label}</Text>
        </LinearGradient>
      )}
    </Pressable>
  );
}

const useStyles = createStyles((colors) => ({
  glow: { borderRadius: radius.md, boxShadow: '0px 6px 24px rgba(0, 245, 160, 0.4)' },
  pressed: { opacity: 0.65, transform: [{ scale: 0.98 }] },
  fill: { borderRadius: radius.md, padding: spacing.md },
  glass: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  label: { color: colors.text, fontSize: fontSize.body, fontWeight: '700', textAlign: 'center' },
}));
