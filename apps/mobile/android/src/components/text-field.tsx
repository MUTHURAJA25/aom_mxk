import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState, type ComponentProps, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

export type TextInputHandle = ComponentRef<typeof TextInput>;

type Props = {
  label: string;
  /** Message shown under the field; also turns the border red. */
  error?: string;
  /** Turn the border red without a message (e.g. when the form shows one error for all fields). */
  invalid?: boolean;
  /** Tints the field without a message: red for a rejected value, amber for an expired one. */
  tone?: 'error' | 'warning';
  /** Masks the value and shows an eye button that reveals it. */
  password?: boolean;
  inputRef?: Ref<TextInputHandle>;
} & Omit<ComponentProps<typeof TextInput>, 'ref' | 'secureTextEntry'>;

export function TextField({
  label,
  error,
  invalid,
  tone,
  password,
  inputRef,
  style,
  ...inputProps
}: Props) {
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error) || invalid;

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          hasError ? styles.inputError : null,
          tone === 'error' && styles.toneError,
          tone === 'warning' && styles.toneWarning,
        ]}>
        <TextInput
          ref={inputRef}
          placeholderTextColor={Colors.placeholder}
          secureTextEntry={password && !revealed}
          // Typed values are medium weight in the design; the placeholder is regular.
          style={[styles.input, !inputProps.value && styles.inputEmpty, style]}
          {...inputProps}
          onFocus={(event) => {
            setFocused(true);
            inputProps.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            inputProps.onBlur?.(event);
          }}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            hitSlop={12}
            onPress={() => setRevealed((value) => !value)}
            style={styles.eye}>
            {revealed ? (
              <Ionicons name="eye-off-outline" size={19} color={Colors.textSecondary} />
            ) : (
              <Image
                source={require('../../assets/images/sign-in/eye.svg')}
                style={styles.eyeIcon}
              />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

export function FieldError({ message }: { message: string }) {
  return (
    <View style={styles.errorRow} accessibilityLiveRegion="polite">
      <Image source={require('../../assets/images/sign-in/error.svg')} style={styles.errorIcon} />
      <Text style={styles.error}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 7,
    color: Colors.navy,
    fontSize: 13.5,
  },
  inputWrapper: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: Radius.medium,
    backgroundColor: Colors.inputBackground,
  },
  inputFocused: {
    borderWidth: 1.6,
    borderColor: Colors.teal,
    backgroundColor: Colors.surface,
  },
  inputError: {
    borderWidth: 1.6,
    borderColor: Colors.error,
  },
  toneError: {
    borderWidth: 1,
    borderColor: Colors.errorStrong,
    backgroundColor: Colors.errorSoft,
  },
  toneWarning: {
    borderWidth: 1,
    borderColor: Colors.warningBorder,
    backgroundColor: Colors.warningFaint,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingRight: Spacing.four,
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '500',
  },
  inputEmpty: {
    fontWeight: '400',
  },
  eye: {
    height: '100%',
    justifyContent: 'center',
    paddingRight: 17,
  },
  eyeIcon: {
    width: 18.17,
    height: 13.18,
  },
  errorRow: {
    marginTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  errorIcon: {
    width: 16,
    height: 16,
  },
  error: {
    flexShrink: 1,
    color: Colors.error,
    fontSize: 12.5,
  },
});
