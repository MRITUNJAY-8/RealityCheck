import { Animated, Image, View } from 'react-native';

import { useColors } from '../theme/ThemeContext';
import { useLoop } from './useLoop';

// The app icon with rounded corners, with rings of light pulsing out of it and
// a spark circling it. The icon has its own dark background, so it looks right
// in both the dark and the light theme.
export function Logo({ size }: { size: number }) {
  const colors = useColors();
  const orbit = useLoop(6000);

  return (
    <View style={{ width: size, height: size, margin: size * 0.18 }}>
      <Ring size={size} color={colors.primary} delay={0} />
      <Ring size={size} color={colors.accent} delay={1200} />
      <Image
        source={require('../../assets/icon.png')}
        style={{ width: size, height: size, borderRadius: size * 0.22 }}
        accessibilityLabel="RealityCheck logo"
      />
      {!orbit.still && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: -size * 0.22,
            top: -size * 0.22,
            width: size * 1.44,
            height: size * 1.44,
            alignItems: 'center',
            transform: [{ rotate: orbit.progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
          }}>
          <View
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: colors.highlight,
              boxShadow: `0px 0px 12px 4px ${colors.highlight}88`,
            }}
          />
        </Animated.View>
      )}
    </View>
  );
}

function Ring({ size, color, delay }: { size: number; color: string; delay: number }) {
  const { progress, still } = useLoop(2400, delay);
  if (still) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size * 0.22,
        borderWidth: 2,
        borderColor: color,
        opacity: progress.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.8, 0] }),
        transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] }) }],
      }}
    />
  );
}
