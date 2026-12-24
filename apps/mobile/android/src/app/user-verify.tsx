import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthHeading, AuthLayout, backToLogin } from '@/components/auth-layout';
import { PrimaryButton } from '@/components/primary-button';
import { StatusDialog } from '@/components/status-dialog';
import { TextField } from '@/components/text-field';
import { Colors } from '@/constants/theme';
import userSignIn from '@/dummydata/user-sign-in.json';

const CODE_LENGTH = 6;
/** Simulated network delay until the user sign-in API is wired up. */
const REQUEST_DELAY_MS = 1200;
const CODE_VALID_MS = userSignIn.codeValidMinutes * 60 * 1000;

type Status = 'idle' | 'mismatch' | 'expired';

/** Second step of the user sign-in: enter the code the Super Admin shared. */
export default function UserVerifyScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [missing, setMissing] = useState(false);
  const [requesting, setRequesting] = useState(false);
  // When the current code was issued; a code older than CODE_VALID_MS has expired.
  const issuedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    issuedAt.current = Date.now();
    return () => clearTimeout(timer.current);
  }, []);

  const verify = () => {
    if (code.length < CODE_LENGTH) {
      setMissing(true);
      return;
    }
    // TODO: replace with the verify-code API call (email + code).
    const expired =
      userSignIn.expiredCodes.includes(code) || Date.now() - issuedAt.current > CODE_VALID_MS;
    if (expired) {
      setStatus('expired');
      return;
    }
    if (code !== userSignIn.verificationCode) {
      setStatus('mismatch');
      return;
    }
    // Clear the sign-in screens from the stack so back doesn't return to them.
    router.dismissAll();
    router.replace('/home');
    router.push({ pathname: '/signed-in', params: { role: 'user' } });
  };

  const requestAnotherCode = () => {
    setRequesting(true);
    // TODO: replace with the user sign-in request API call.
    timer.current = setTimeout(() => {
      issuedAt.current = Date.now();
      setCode('');
      setStatus('idle');
      setMissing(false);
      setRequesting(false);
    }, REQUEST_DELAY_MS);
  };

  const expired = status === 'expired';
  const message =
    status === 'mismatch'
      ? 'That code doesn’t match. Check it with your Super Admin and try again.'
      : expired
        ? 'The previous code is no longer valid, kindly use the new code to sign in.'
        : missing
          ? `Enter the ${CODE_LENGTH}-digit code.`
          : '';

  return (
    <AuthLayout
      overlay={
        <Modal
          transparent
          visible={requesting}
          animationType="fade"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={() => {
            // The request can't be cancelled; keep the dialog up until it finishes.
          }}>
          <StatusDialog
            variant="loading"
            title="Sending your request…"
            message={"We're sending your sign-in request to\nthe Super Admin."}
          />
        </Modal>
      }>
      <AuthHeading
        title={expired ? 'Verification code expired' : 'Enter verification code'}
        subtitle={
          expired
            ? 'Request a new Verification code from your Super Admin.'
            : 'Contact your Super Admin to get the verification code.'
        }
      />

      <View>
        <TextField
          label="Verification code"
          placeholder={`Enter ${CODE_LENGTH}-digit code`}
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          returnKeyType="done"
          accessibilityHint={email ? `Code for ${email}` : undefined}
          value={code}
          onChangeText={(value) => {
            setCode(value.replace(/\D/g, ''));
            setStatus('idle');
            setMissing(false);
          }}
          onSubmitEditing={verify}
          tone={expired ? 'warning' : status === 'mismatch' || missing ? 'error' : undefined}
          style={code ? styles.codeFilled : undefined}
        />
        {message ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.message, expired ? styles.messageWarning : styles.messageError]}>
            {message}
          </Text>
        ) : null}
      </View>

      <PrimaryButton title="Verify email address" onPress={verify} />

      <View style={styles.links}>
        <TextLink title="Request another code" onPress={requestAnotherCode} />
        <TextLink title="Use a different email" onPress={backToLogin} />
      </View>
    </AuthLayout>
  );
}

function TextLink({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" hitSlop={8} onPress={onPress}>
      {({ pressed }) => <Text style={[styles.link, pressed && styles.pressed]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  codeFilled: {
    letterSpacing: 4,
  },
  message: {
    marginTop: 9,
    fontSize: 13,
    lineHeight: 18,
  },
  messageError: {
    color: Colors.errorStrong,
  },
  messageWarning: {
    color: Colors.warningBorder,
  },
  links: {
    alignItems: 'center',
    gap: 18,
  },
  link: {
    color: Colors.teal,
    fontSize: 13.5,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.6,
  },
});
