import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import { createStyles, useColors } from '../theme/ThemeContext';
import { fontSize, radius, spacing } from '../theme/theme';
import { useLoop } from './useLoop';

type ButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean; // glass instead of glowing
  disabled?: boolean;
};

export function Button({ label, onPress, secondary, disabled }: ButtonProps) {
  const styles = useStyles();
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  // Shrinks under the finger and springs back.
  const spring = (toValue: number) => Animated.spring(scale, { toValue, speed: 40, bounciness: 12, useNativeDriver: true }).start();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => spring(0.94)}
      onPressOut={() => spring(1)}>
      <Animated.View style={[!secondary && styles.glow, disabled && styles.dimmed, { transform: [{ scale }] }]}>
        {secondary ? (
          <Text style={[styles.label, styles.glass]}>{label}</Text>
        ) : (
          <LinearGradient colors={[colors.primary, colors.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.fill}>
            {!disabled && <Shine />}
            <Text style={[styles.label, { color: colors.onAccent }]}>{label}</Text>
          </LinearGradient>
        )}
      </Animated.View>
    </Pressable>
  );
}

// A band of light that sweeps across the glowing buttons.
function Shine() {
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const { progress, still } = useLoop(3600);
  if (still) return null;

  return (
    <View style={styles.shineArea} pointerEvents="none" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <Animated.View
        style={[
          styles.shine,
          {
            transform: [
              { translateX: progress.interpolate({ inputRange: [0, 0.35, 1], outputRange: [-80, width + 80, width + 80] }) },
              { skewX: '-20deg' },
            ],
          },
        ]}
      />
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  glow: { borderRadius: radius.md, boxShadow: '0px 6px 24px rgba(0, 245, 160, 0.4)' },
  dimmed: { opacity: 0.65 },
  fill: { borderRadius: radius.md, padding: spacing.md },
  shineArea: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, overflow: 'hidden', borderRadius: radius.md },
  shine: { width: 44, height: '100%', backgroundColor: 'rgba(255, 255, 255, 0.45)' },
  glass: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  label: { color: colors.text, fontSize: fontSize.body, fontWeight: '700', textAlign: 'center' },
}));
