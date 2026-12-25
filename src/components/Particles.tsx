import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { useColors } from '../theme/ThemeContext';
import type { Colors } from '../theme/theme';
import { Aurora } from './Aurora';
import { ShootingStar } from './ShootingStar';

const COUNT = 30;

// Small glowing dots that float upwards and twinkle behind a screen.
export function Particles({ colors: fixed }: { colors?: Colors }) {
  const themed = useColors();
  const colors = fixed ?? themed;
  const { width, height } = useWindowDimensions();

  // Random places and speeds, chosen once.
  const dots = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, index) => ({
        index,
        x: Math.random(),
        y: Math.random(),
        size: 2 + Math.random() * 4,
        duration: 9000 + Math.random() * 12000,
        sway: (Math.random() - 0.5) * 60,
      })),
    [],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Aurora colors={colors} />
      <ShootingStar color={colors.accent} />
      {dots.map((dot) => (
        <Dot
          key={dot.index}
          {...dot}
          x={dot.x * width}
          y={dot.y * height}
          color={[colors.primary, colors.highlight, colors.accent][dot.index % 3]}
        />
      ))}
    </View>
  );
}

type DotProps = { x: number; y: number; size: number; duration: number; sway: number; color: string };

function Dot({ x, y, size, duration, sway, color }: DotProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const still = useReducedMotion(); // respect the phone's "remove animations" setting

  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(
      Animated.timing(progress, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [progress, duration, still]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: color,
        boxShadow: `0px 0px ${size * 3}px ${size}px ${color}66`,
        // Fades in, drifts up and fades out, so the restart is invisible.
        opacity: still ? 0.5 : progress.interpolate({ inputRange: [0, 0.2, 0.5, 0.8, 1], outputRange: [0, 0.9, 0.35, 0.9, 0] }),
        transform: [
          { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [60, -120] }) },
          { translateX: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, sway, 0] }) },
        ],
      }}
    />
  );
}
