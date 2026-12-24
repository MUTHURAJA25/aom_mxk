import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'solid' | 'outline' | 'danger';
  icon?: ComponentProps<typeof Ionicons>['name'];
};

export function PrimaryButton({ title, onPress, disabled, variant = 'solid', icon }: Props) {
  const outline = variant === 'outline';
  const textColor = disabled ? Colors.textSecondary : outline ? Colors.teal : Colors.white;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outline && styles.outline,
        variant === 'danger' && !disabled && styles.danger,
        disabled && styles.disabled,
        pressed && !disabled && styles.dimmed,
      ]}
    >
      {icon ? <Ionicons name={icon} size={20} color={textColor} /> : null}
      <Text style={[styles.title, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    flexDirection: 'row',
    gap: Spacing.two,
    borderRadius: Radius.pill,
    backgroundColor: Colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outline: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  danger: {
    backgroundColor: Colors.errorStrong,
  },
  disabled: {
    borderWidth: 0,
    backgroundColor: Colors.disabled,
  },
  dimmed: {
    opacity: 0.7,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
  },
});
