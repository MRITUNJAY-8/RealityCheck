import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { fontSize, radius, spacing } from '../theme/theme';
import { createStyles, useColors } from '../theme/ThemeContext';

// A labelled text box. It accepts every setting a TextInput accepts.
export function Field({ label, style, ...inputProps }: TextInputProps & { label: string }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, inputProps.multiline && styles.multiline, style]}
        {...inputProps}
      />
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  group: { gap: spacing.xs },
  label: { color: colors.textMuted, fontSize: fontSize.small, fontWeight: '600' },
  input: {
    color: colors.text,
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: fontSize.body,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
}));
