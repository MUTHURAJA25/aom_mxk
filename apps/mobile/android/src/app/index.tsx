import { Link, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthLayout } from '@/components/auth-layout';
import { PrimaryButton } from '@/components/primary-button';
import { StatusDialog } from '@/components/status-dialog';
import { FieldError, TextField, type TextInputHandle } from '@/components/text-field';
import { Colors, Radius } from '@/constants/theme';
import { ApiError } from '@/services/api-client';
import { login, revokeToken } from '@/services/auth';
import { setSession } from '@/lib/session';

/** Simulated network delay until the user sign-in request API exists. */
const SIGN_IN_DELAY_MS = 1200;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Role = 'admin' | 'user';

type Errors = { email?: string; password?: string; credentials?: string };

export default function SignInScreen() {
  const [role, setRole] = useState<Role>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [signingIn, setSigningIn] = useState(false);
  const passwordRef = useRef<TextInputHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const signIn = async () => {
    if (signingIn) return;
    const nextErrors: Errors = {};
    if (!email.trim()) nextErrors.email = 'Enter your email';
    if (!password) nextErrors.password = 'Enter your password';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSigningIn(true);
    try {
      const session = await login(email.trim(), password);
      if (session.user.role !== 'admin') {
        // Valid account, wrong tab: don't keep its token around.
        void revokeToken(session.token);
        setErrors({ credentials: "This account doesn't have Admin access." });
        return;
      }
      setSession(session);
      setPassword('');
      router.replace('/home');
      router.push('/signed-in');
    } catch (error) {
      setErrors({ credentials: signInErrorMessage(error) });
    } finally {
      setSigningIn(false);
    }
  };

  const requestSignIn = () => {
    const value = email.trim();
    if (!value) {
      setErrors({ email: 'Enter your email' });
      return;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setErrors({ email: 'Enter a valid email address' });
      return;
    }
    setErrors({});
    setSigningIn(true);
    // TODO: replace with the user sign-in request API call.
    timer.current = setTimeout(() => {
      setSigningIn(false);
      router.push({ pathname: '/user-verify', params: { email: value } });
    }, SIGN_IN_DELAY_MS);
  };

  const switchRole = (next: Role) => {
    if (next === role) return;
    setRole(next);
    setPassword('');
    setErrors({});
  };

  const passwordError = errors.password ?? errors.credentials;
  const isUser = role === 'user';

  return (
    <AuthLayout
      cardStyle={styles.card}
      overlay={
        <Modal
          transparent
          visible={signingIn}
          animationType="fade"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={() => {
            // Signing in can't be cancelled; keep the dialog up until it finishes.
          }}>
          {isUser ? (
            <StatusDialog
              variant="loading"
              title="Sending your request…"
              message={"We're sending your sign-in request to\nthe Super Admin."}
            />
          ) : (
            <StatusDialog
              variant="loading"
              title="Signing you in…"
              message={"We're verifying your Super Admin\ncredentials."}
            />
          )}
        </Modal>
      }>
      <RoleTabs value={role} onChange={switchRole} />

      <View>
        <Text style={styles.heading}>Welcome to FinTrace</Text>
        <Text style={styles.subheading}>
          {isUser
            ? 'Account Opening Management Platform'
            : 'Sign in to continue to your workspace.'}
        </Text>
      </View>

      <TextField
        label="Email"
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType={isUser ? 'send' : 'next'}
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setErrors({});
        }}
        onSubmitEditing={isUser ? requestSignIn : () => passwordRef.current?.focus()}
        error={errors.email}
      />

      {isUser ? (
        <View style={styles.userActions}>
          <PrimaryButton title="Request sign-in" onPress={requestSignIn} />
          <Text style={styles.note}>Your request goes to the Super Admin.</Text>
        </View>
      ) : (
        <>
          <View>
            <TextField
              label="Password"
              placeholder="Enter your password"
              password
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="done"
              inputRef={passwordRef}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setErrors({});
              }}
              onSubmitEditing={signIn}
              invalid={Boolean(passwordError)}
            />
            {passwordError ? <FieldError message={passwordError} /> : null}
          </View>

          <Link href="/forgot-password" style={styles.forgot}>
            Forgot password?
          </Link>

          <PrimaryButton title="Login" onPress={signIn} />
        </>
      )}
    </AuthLayout>
  );
}

function signInErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    // 401/422: the API's "The provided credentials are incorrect."
    if (error.status === 401 || error.status === 422) {
      return 'Incorrect email or password. Try again.';
    }
    if (error.status === 0) return error.message;
  }
  return 'Something went wrong. Try again.';
}

const ROLE_TABS: { value: Role; label: string }[] = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
];

function RoleTabs({ value, onChange }: { value: Role; onChange: (role: Role) => void }) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {ROLE_TABS.map((tab) => {
        const selected = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.value)}
            style={[styles.tab, selected && styles.tabSelected]}>
            <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingTop: 37,
    paddingBottom: 47,
  },
  heading: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '700',
  },
  subheading: {
    marginTop: 12,
    color: Colors.textSecondary,
    fontSize: 14,
  },
  tabs: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.inputBackground,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
  },
  tab: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  tabSelected: {
    backgroundColor: Colors.teal,
  },
  tabLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  tabLabelSelected: {
    color: Colors.white,
  },
  userActions: {
    gap: 16,
    marginTop: 2,
  },
  note: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
  forgot: {
    alignSelf: 'flex-end',
    color: Colors.teal,
    fontSize: 14,
    fontWeight: '600',
  },
});
