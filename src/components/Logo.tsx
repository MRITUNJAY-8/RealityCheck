import { Image } from 'react-native';

// The app icon with rounded corners. It has its own dark background,
// so it looks right in both the dark and the light theme.
export function Logo({ size }: { size: number }) {
  return (
    <Image
      source={require('../../assets/icon.png')}
      style={{ width: size, height: size, borderRadius: size * 0.22 }}
      accessibilityLabel="RealityCheck logo"
    />
  );
}
