import { useEffect, useRef, type ReactNode } from 'react';
import { Animated } from 'react-native';

// Makes whatever is inside fade in while sliding up a little.
export function FadeIn({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  // A number that the animation moves from 0 (hidden) to 1 (shown).
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: 1, duration: 350, delay, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [progress, delay]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return <Animated.View style={{ opacity: progress, transform: [{ translateY }] }}>{children}</Animated.View>;
}
