import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { AuthHeading, AuthLayout, backToLogin } from '@/components/auth-layout';
import { PrimaryButton } from '@/components/primary-button';
import { StatusDialog } from '@/components/status-dialog';
import { TextField } from '@/components/text-field';
import { Colors } from '@/constants/theme';
import passwordReset from '@/dummydata/password-reset.json';

/** Simulated network delay until the forgot-password API is wired up. */
const SEND_DELAY_MS = 1200;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Phase = 'idle' | 'sending' | 'sent';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [phase, setPhase] = useState<Phase>('idle');
  const [tooManyRequests, setTooManyRequests] = useState(false);
  const requestCount = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const sendResetLink = () => {
    const value = email.trim();
    if (!value) return setError('Enter your email');
    if (!EMAIL_PATTERN.test(value)) return setError('Enter a valid email address.');
    setError(undefined);

    // TODO: replace with the forgot-password API; show this when it answers 429.
    if (requestCount.current >= passwordReset.maxRequests) {
      setPhase('idle');
      setTooManyRequests(true);
      return;
    }

    setPhase('sending');
    timer.current = setTimeout(() => {
      requestCount.current += 1;
      setPhase('sent');
    }, SEND_DELAY_MS);
  };

  const leaveDialogForLogin = () => {
    setPhase('idle');
    backToLogin();
  };

  return (
    <AuthLayout
      overlay={
        <Modal
          transparent
          visible={phase !== 'idle'}
          animationType="fade"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={() => {
            if (phase === 'sent') setPhase('idle');
          }}>
          {phase === 'sending' ? (
            <StatusDialog
              variant="loading"
              title="Sending reset link…"
              message="Please wait while we process your request."
            />
          ) : (
            <StatusDialog
              variant="email"
              title="Check your email"
              message="If this email is registered to a Super Admin account, you’ll receive a reset link at:"
              highlight={email.trim()}
              action={
                <>
                  <PrimaryButton title="Resend link" onPress={sendResetLink} />
                  <PrimaryButton
                    title="Back to login"
                    variant="outline"
                    onPress={leaveDialogForLogin}
                  />
                </>
              }
            />
          )}
        </Modal>
      }>
      <AuthHeading
        title="Forgot your password?"
        subtitle="Enter your registered email to request a password reset link."
      />

      <TextField
        label="Email"
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setError(undefined);
        }}
        onSubmitEditing={sendResetLink}
        error={error}
      />

      {tooManyRequests ? (
        <View style={styles.banner} accessibilityRole="alert">
          <Image source={require('../../assets/images/sign-in/error.svg')} style={styles.bannerIcon} />
          <Text style={styles.bannerText}>Too many requests. Try again later.</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <PrimaryButton
          title="Send reset link"
          onPress={sendResetLink}
          disabled={tooManyRequests}
        />
        <PrimaryButton title="Back to login" variant="outline" onPress={backToLogin} />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.errorSoft,
  },
  bannerIcon: {
    width: 16,
    height: 16,
    marginTop: 1,
  },
  bannerText: {
    flex: 1,
    color: Colors.errorStrong,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  actions: {
    gap: 16,
  },
});
