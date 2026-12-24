import { useState, type ReactNode } from 'react';
import { Animated, useWindowDimensions } from 'react-native';

// Items grow and fade in as you scroll to them, and fade back as you scroll away.
export function ScrollReveal({ children, scrollY }: { children: ReactNode; scrollY: Animated.Value }) {
  const { height } = useWindowDimensions();
  const [top, setTop] = useState<number | null>(null); // where this item sits on the page

  // "enter" is the scroll position at which the item reaches the bottom of the screen.
  const enter = (top ?? 0) - height;
  const range = { inputRange: [enter - 30, enter + 70], extrapolate: 'clamp' as const };

  return (
    <Animated.View
      onLayout={(event) => setTop(event.nativeEvent.layout.y)}
      style={
        top === null
          ? undefined
          : {
              opacity: scrollY.interpolate({ ...range, outputRange: [0.1, 1] }),
              transform: [
                { translateY: scrollY.interpolate({ ...range, outputRange: [36, 0] }) },
                { scale: scrollY.interpolate({ ...range, outputRange: [0.92, 1] }) },
              ],
            }
      }>
      {children}
    </Animated.View>
  );
}
