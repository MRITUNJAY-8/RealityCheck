import { Animated, useWindowDimensions } from 'react-native';

import type { Colors } from '../theme/theme';
import { useLoop } from './useLoop';

// Large soft lights that drift slowly across the background.
export function Aurora({ colors }: { colors: Colors }) {
  const { width, height } = useWindowDimensions();

  return (
    <>
      <Light x={width * 0.05} y={height * 0.12} color={colors.primary} duration={17000} reach={width * 0.55} />
      <Light x={width * 0.8} y={height * 0.45} color={colors.accent} duration={23000} reach={-width * 0.5} />
      <Light x={width * 0.25} y={height * 0.82} color={colors.highlight} duration={29000} reach={width * 0.4} />
    </>
  );
}

type LightProps = { x: number; y: number; color: string; duration: number; reach: number };

function Light({ x, y, color, duration, reach }: LightProps) {
  const { progress } = useLoop(duration);
  const inputRange = [0, 0.25, 0.5, 0.75, 1]; // a round trip that ends where it began

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: `${color}22`, // a shadow is only drawn outside, so fill the middle
        boxShadow: `0px 0px 120px 70px ${color}22`,
        transform: [
          { translateX: progress.interpolate({ inputRange, outputRange: [0, reach * 0.6, reach, reach * 0.3, 0] }) },
          { translateY: progress.interpolate({ inputRange, outputRange: [0, -90, 20, 100, 0] }) },
          { scale: progress.interpolate({ inputRange, outputRange: [1, 1.6, 1, 1.4, 1] }) },
        ],
      }}
    />
  );
}
