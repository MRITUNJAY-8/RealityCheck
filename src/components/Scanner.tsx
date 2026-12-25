import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

import { createStyles, useColors } from '../theme/ThemeContext';
import { spacing } from '../theme/theme';

const SIZE = 180;

// A radar-like animation shown while the app is searching.
export function Scanner() {
  const styles = useStyles();
  const colors = useColors();
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = (value: Animated.Value, duration: number) =>
      Animated.loop(
        Animated.timing(value, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }),
      );
    const animations = [loop(spin, 1400), loop(pulse, 1800)];
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, [spin, pulse]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.25] });
  const fade = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] });

  return (
    <View style={styles.wrap}>
      <View style={styles.area}>
        <Animated.View style={[styles.ring, { opacity: fade, transform: [{ scale }] }]} />
        <Animated.View style={[styles.sweep, { transform: [{ rotate }] }]} />
        <View style={styles.inner} />
        <Ionicons name="search" size={44} color={colors.highlight} />
      </View>
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  wrap: { alignItems: 'center', paddingVertical: spacing.lg },
  area: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  ring: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  sweep: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 4,
    borderColor: 'transparent',
    borderTopColor: colors.highlight,
    borderRightColor: colors.primary,
  },
  inner: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
}));
