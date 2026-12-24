import { Image } from 'expo-image';

const LOGO_RATIO = 158 / 38;

export function Logo({ height = 38 }: { height?: number }) {
  return (
    <Image
      accessibilityLabel="FinTrace"
      source={require('../../assets/logo/FinTrace logo.png')}
      contentFit="contain"
      style={{ width: height * LOGO_RATIO, height }}
    />
  );
}
