import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Logo } from '@/components/logo';
import { Colors, Spacing } from '@/constants/theme';

type Props = {
  /** When set, shows this title instead of the logo. */
  title?: string;
  /** Show a back arrow before the title. Defaults to true. */
  back?: boolean;
  /** Optional action shown at the right edge of the header. */
  right?: ReactNode;
  /** Overrides the back arrow's default `router.back()`. */
  onBack?: () => void;
};

export function AppHeader({ title, back = true, right, onBack }: Props) {
  return (
    <View style={styles.header}>
      {title ? (
        <>
          {back ? (
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={12}
              onPress={onBack ?? (() => router.back())}>
              <Ionicons name="arrow-back" size={24} color={Colors.navy} />
            </Pressable>
          ) : null}
          <Text style={styles.title}>{title}</Text>
        </>
      ) : (
        <Logo height={34} />
      )}
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.five,
    paddingHorizontal: Spacing.five,
    backgroundColor: Colors.surface,
  },
  right: {
    marginLeft: 'auto',
  },
  title: {
    color: Colors.navy,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 25,
  },
});
