import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { signOut as endSession } from '@/services/auth';

/** Bottom sheet shown over the Account tab (transparent-modal route). */
export default function SignOutSheet() {
  const insets = useSafeAreaInsets();
  const [slide] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(slide, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [slide]);

  const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [260, 0] });

  const cancel = () => router.back();
  const signOut = () => {
    endSession();
    router.dismissAll();
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Close"
        style={[StyleSheet.absoluteFill, styles.scrim]}
        onPress={cancel}
      />
      <Animated.View
        style={[styles.sheet, { paddingBottom: 12 + insets.bottom, transform: [{ translateY }] }]}>
        <View style={styles.handleArea}>
          <View style={styles.handle} />
        </View>
        <View style={styles.content}>
          <View style={styles.text}>
            <View style={styles.titleRow}>
              <Image
                source={require('../../assets/images/account/logout-navy.svg')}
                style={styles.icon}
              />
              <Text style={styles.title} accessibilityRole="header">
                Sign Out
              </Text>
            </View>
            <Text style={styles.message}>Are you sure you want to sign out?</Text>
          </View>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={cancel}
              style={({ pressed }) => [styles.button, styles.cancel, pressed && styles.pressed]}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={signOut}
              style={({ pressed }) => [styles.button, styles.confirm, pressed && styles.pressed]}>
              <Text style={styles.confirmText}>Sign Out</Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: Colors.scrim,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: Colors.surface,
  },
  handleArea: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 8,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.handle,
  },
  content: {
    gap: 24,
    paddingTop: 8,
    paddingHorizontal: 24,
  },
  text: {
    gap: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  icon: {
    width: 28,
    height: 28,
  },
  title: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 36,
  },
  message: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
  },
  cancel: {
    borderWidth: 1,
    borderColor: Colors.divider,
    backgroundColor: Colors.surface,
  },
  confirm: {
    backgroundColor: Colors.teal,
  },
  pressed: {
    opacity: 0.8,
  },
  cancelText: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  confirmText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
});
