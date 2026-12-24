import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/logo';
import { Colors, Radius } from '@/constants/theme';

// Pixel sizes of the decorative background crops (exported at 2x from Figma).
const TOP_ART = { width: 824, height: 500 };
const BOTTOM_ART = { width: 824, height: 390 };

type Props = {
  children: ReactNode;
  /** Overrides for the white card (e.g. its padding). */
  cardStyle?: StyleProp<ViewStyle>;
  /** Rendered outside the scroll view, e.g. a Modal. */
  overlay?: ReactNode;
};

/**
 * Shared shell for the sign-in and password-recovery screens: illustrated
 * background, logo, and a white card that holds the form.
 */
export function AuthLayout({ children, cardStyle, overlay }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const topArtHeight = (width * TOP_ART.height) / TOP_ART.width;

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/sign-in/background-top.png')}
        style={[styles.topArt, { height: topArtHeight }]}
      />
      <Image
        source={require('../../assets/images/sign-in/background-bottom.png')}
        style={[styles.bottomArt, { height: (width * BOTTOM_ART.height) / BOTTOM_ART.width }]}
      />

      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top, paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={[styles.hero, { height: Math.max(topArtHeight - insets.top, 140) }]}>
            <Logo height={33} />
          </View>
          <View style={[styles.card, cardStyle]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>

      {overlay}
    </View>
  );
}

/** Return to the sign-in screen, unwinding the stack when there is one. */
export function backToLogin() {
  if (router.canDismiss()) router.dismissTo('/');
  else router.replace('/');
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  topArt: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomArt: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  hero: {
    paddingTop: 6,
    paddingLeft: 9,
  },
  card: {
    gap: 22,
    paddingVertical: 36,
    paddingHorizontal: 25,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.xlarge,
    backgroundColor: Colors.surface,
  },
  heading: {
    gap: 9,
  },
  title: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
