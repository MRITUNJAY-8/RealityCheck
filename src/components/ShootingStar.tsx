import { LinearGradient } from 'expo-linear-gradient';
import { Animated, useWindowDimensions } from 'react-native';

import { useLoop } from './useLoop';

// A streak of light that crosses the screen now and then.
export function ShootingStar({ color }: { color: string }) {
  const { width, height } = useWindowDimensions();
  const { progress, still } = useLoop(7000, 1200);
  if (still) return null;

  // It flies during the first part of each loop and waits for the rest.
  const inputRange = [0, 0.16, 1];

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: -100,
        top: height * 0.08,
        opacity: progress.interpolate({ inputRange: [0, 0.02, 0.12, 0.16, 1], outputRange: [0, 1, 1, 0, 0] }),
        transform: [
          { translateX: progress.interpolate({ inputRange, outputRange: [0, width + 200, width + 200] }) },
          { translateY: progress.interpolate({ inputRange, outputRange: [0, height * 0.3, height * 0.3] }) },
          { rotate: `${Math.atan2(height * 0.3, width + 200)}rad` },
        ],
      }}>
      <LinearGradient
        colors={[`${color}00`, color]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ width: 90, height: 2, borderRadius: 1 }}
      />
    </Animated.View>
  );
}
