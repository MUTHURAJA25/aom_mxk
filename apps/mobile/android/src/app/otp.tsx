import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { type TextInputHandle } from '@/components/text-field';
import { Colors, Radius, Spacing } from '@/constants/theme';
import loginResponse from '@/dummydata/login-response.json';
import otpData from '@/dummydata/otp.json';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

export default function OtpScreen() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const inputRef = useRef<TextInputHandle>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const verify = () => {
    if (code.length < OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH}-digit code`);
      return;
    }
    if (code !== otpData.otp) {
      setError('Incorrect code. Please try again.');
      return;
    }
    setError('');
    // Clear the login/OTP screens from the stack so back doesn't return to them.
    router.dismissAll();
    router.replace('/home');
  };

  const resend = () => {
    setCode('');
    setError('');
    setInfo('A new code has been sent');
    setSecondsLeft(RESEND_SECONDS);
    inputRef.current?.focus();
  };

  return (
    <Screen
      header={<AppHeader title="Verify OTP" />}
      footer={<PrimaryButton title="Verify" onPress={verify} />}>
      <Text style={styles.heading}>Enter verification code</Text>
      <Text style={styles.subheading}>
        We sent a {OTP_LENGTH}-digit code to {maskEmail(loginResponse.data.user.email)}
      </Text>

      <View style={styles.boxes}>
        {Array.from({ length: OTP_LENGTH }, (_, index) => {
          const focused = index === Math.min(code.length, OTP_LENGTH - 1);
          return (
            <View
              key={index}
              style={[styles.box, focused && styles.boxFocused, error ? styles.boxError : null]}>
              <Text style={styles.digit}>{code[index] ?? ''}</Text>
            </View>
          );
        })}
        {/* Invisible input stretched over the boxes so a tap anywhere focuses it. */}
        <TextInput
          ref={inputRef}
          autoFocus
          caretHidden
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          autoComplete="sms-otp"
          textContentType="oneTimeCode"
          value={code}
          onChangeText={(value) => {
            setCode(value.replace(/\D/g, ''));
            setError('');
            setInfo('');
          }}
          onSubmitEditing={verify}
          accessibilityLabel="Verification code"
          style={styles.hiddenInput}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {info && !error ? <Text style={styles.info}>{info}</Text> : null}

      <View style={styles.resendRow}>
        <Text style={styles.resendText}>Didn&apos;t receive the code?</Text>
        {secondsLeft > 0 ? (
          <Text style={styles.timer}>Resend in 0:{String(secondsLeft).padStart(2, '0')}</Text>
        ) : (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={resend}>
            <Text style={styles.resend}>Resend</Text>
          </Pressable>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginTop: Spacing.two,
    color: Colors.navy,
    fontSize: 24,
    fontWeight: '700',
  },
  subheading: {
    marginTop: Spacing.three,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  boxes: {
    marginTop: Spacing.seven,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  box: {
    width: 48,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.medium,
    backgroundColor: Colors.surface,
  },
  boxFocused: {
    borderColor: Colors.teal,
    borderWidth: 2,
  },
  boxError: {
    borderColor: Colors.error,
  },
  digit: {
    color: Colors.navy,
    fontSize: 22,
    fontWeight: '600',
  },
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0.02,
    color: 'transparent',
  },
  error: {
    marginTop: Spacing.four,
    color: Colors.error,
    fontSize: 13,
  },
  info: {
    marginTop: Spacing.four,
    color: Colors.teal,
    fontSize: 13,
  },
  resendRow: {
    marginTop: Spacing.six,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  resendText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  timer: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  resend: {
    color: Colors.teal,
    fontSize: 14,
    fontWeight: '700',
  },
});
