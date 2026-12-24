import { Image } from 'expo-image';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type Props = {
  variant: 'loading' | 'success' | 'email' | 'custom';
  title: string;
  message: string;
  /** Emphasised line under the message, e.g. the email address a link was sent to. */
  highlight?: string;
  /** Icon shown for the 'custom' variant. */
  icon?: ReactNode;
  /** Buttons under the message; several are stacked with a 12px gap. */
  action?: ReactNode;
};

const ICONS = {
  success: require('../../assets/images/sign-in/success.svg'),
  email: require('../../assets/images/sign-in/email.svg'),
};

/**
 * Centred pop-up card over a dimmed backdrop. Render it inside a transparent Modal
 * or a transparent-modal route so it covers the whole screen.
 */
export function StatusDialog({ variant, title, message, highlight, icon, action }: Props) {
  return (
    <View style={styles.backdrop}>
      <View style={styles.dialogWrapper} accessibilityRole="alert" accessibilityLiveRegion="polite">
        <View style={styles.shadow} />
        <View style={[styles.dialog, action ? styles.dialogWithAction : null]}>
          {variant === 'loading' ? (
            <Spinner />
          ) : variant === 'custom' ? (
            icon
          ) : (
            <Image
              source={ICONS[variant]}
              style={variant === 'email' ? styles.emailIcon : styles.icon}
            />
          )}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {highlight ? <Text style={styles.highlight}>{highlight}</Text> : null}
          {action ? <View style={styles.action}>{action}</View> : null}
        </View>
      </View>
    </View>
  );
}

function Spinner() {
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [rotation]);

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={styles.icon} accessibilityLabel="Loading">
      <Image
        source={require('../../assets/images/sign-in/loading-track.svg')}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
        <Image
          source={require('../../assets/images/sign-in/loading-arc.svg')}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: Colors.scrim,
  },
  dialogWrapper: {
    width: '100%',
    maxWidth: 356,
  },
  shadow: {
    ...StyleSheet.absoluteFill,
    top: 6,
    bottom: -6,
    borderRadius: Radius.dialog,
    backgroundColor: Colors.dialogShadow,
  },
  dialog: {
    alignItems: 'center',
    paddingTop: 36,
    paddingBottom: 31,
    paddingHorizontal: Spacing.six,
    borderRadius: Radius.dialog,
    backgroundColor: Colors.surface,
  },
  dialogWithAction: {
    paddingBottom: 28,
  },
  icon: {
    width: 76,
    height: 76,
  },
  emailIcon: {
    width: 72,
    height: 72,
  },
  title: {
    marginTop: 15,
    color: Colors.navy,
    fontSize: 23,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    marginTop: 12,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  highlight: {
    marginTop: 14,
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    gap: 12,
    marginTop: 27,
  },
});
