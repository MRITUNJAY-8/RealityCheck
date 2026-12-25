import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

// A number that keeps running from 0 to 1, to drive an endless animation.
// It stays still if the phone's "remove animations" setting is on.
export function useLoop(duration: number, delay = 0) {
  const progress = useRef(new Animated.Value(0)).current;
  const still = useReducedMotion();

  useEffect(() => {
    if (still) return;
    let loop: Animated.CompositeAnimation | undefined;
    const timer = setTimeout(() => {
      loop = Animated.loop(
        Animated.timing(progress, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }),
      );
      loop.start();
    }, delay);
    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [progress, duration, delay, still]);

  return { progress, still };
}
