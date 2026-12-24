import { Redirect, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { AuthHeading, AuthLayout, backToLogin } from '@/components/auth-layout';
import { PrimaryButton } from '@/components/primary-button';
import { StatusDialog } from '@/components/status-dialog';
import { TextField, type TextInputHandle } from '@/components/text-field';
import { Colors } from '@/constants/theme';
import passwordReset from '@/dummydata/password-reset.json';

const MIN_PASSWORD_LENGTH = 8;

function isStrongPassword(value: string) {
  return (
    value.length >= MIN_PASSWORD_LENGTH &&
    /[A-Za-z]/.test(value) &&
    /\d/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}

type Errors = { password?: string; confirm?: string };

/**
 * Opened from the reset link in the email: bankingapp://reset-password?token=…
 * An unknown, expired or used token sends the user to /reset-link-expired.
 */
export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [updated, setUpdated] = useState(false);
  const confirmRef = useRef<TextInputHandle>(null);

  // TODO: validate the token with the API instead of the dummy value.
  if (token !== passwordReset.validToken) return <Redirect href="/reset-link-expired" />;

  const resetPassword = () => {
    const nextErrors: Errors = {};
    if (!password) nextErrors.password = 'Enter a new password';
    else if (!isStrongPassword(password))
      nextErrors.password = 'Password is too weak. Follow the rules below.';
    if (!nextErrors.password) {
      if (!confirm) nextErrors.confirm = 'Re-enter your new password';
      else if (confirm !== password)
        nextErrors.confirm = 'Passwords don’t match. Re-enter your new password.';
    }
    setErrors(nextErrors);
    // TODO: call the reset-password API with the token.
    if (Object.keys(nextErrors).length === 0) setUpdated(true);
  };

  return (
    <AuthLayout
      overlay={
        <Modal
          transparent
          visible={updated}
          animationType="fade"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={backToLogin}>
          <StatusDialog
            variant="success"
            title="Password updated"
            message="You can now sign in with your new password."
            action={<PrimaryButton title="Go to login" onPress={backToLogin} />}
          />
        </Modal>
      }>
      <AuthHeading
        title="Reset password"
        subtitle="Create a new password for your FinTrace account."
      />

      <View style={styles.fields}>
        <TextField
          label="New password"
          placeholder="Enter a new password"
          password
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setErrors({});
          }}
          onSubmitEditing={() => confirmRef.current?.focus()}
          error={errors.password}
        />
        <TextField
          label="Confirm password"
          placeholder="Re-enter your new password"
          password
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          inputRef={confirmRef}
          value={confirm}
          onChangeText={(value) => {
            setConfirm(value);
            setErrors({});
          }}
          onSubmitEditing={resetPassword}
          error={errors.confirm}
        />
      </View>

      <View style={styles.rules}>
        <Text style={styles.rulesTitle}>Password requirements</Text>
        <Text style={styles.rule}>• At least {MIN_PASSWORD_LENGTH} characters</Text>
        <Text style={styles.rule}>• Include letters, a number, and a symbol</Text>
      </View>

      <PrimaryButton title="Reset password" onPress={resetPassword} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  fields: {
    gap: 16,
  },
  rules: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.infoSoft,
  },
  rulesTitle: {
    marginBottom: 6,
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  rule: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
});
