import { router, useLocalSearchParams } from 'expo-router';

import { PrimaryButton } from '@/components/primary-button';
import { StatusDialog } from '@/components/status-dialog';
import { useSession } from '@/lib/session';

/** Shown over the dashboard right after a successful sign-in. */
export default function SignedInDialog() {
  const { role } = useLocalSearchParams<{ role?: 'user' }>();
  const session = useSession();

  if (role === 'user') {
    return (
      <StatusDialog
        variant="success"
        title="You’re signed in"
        message="Your email is verified."
        action={<PrimaryButton title="Welcome to FinTrace" onPress={() => router.back()} />}
      />
    );
  }

  const name = session?.user.name ?? '';
  const displayName = name.charAt(0).toUpperCase() + name.slice(1);

  return (
    <StatusDialog
      variant="success"
      title="You’re signed in"
      message={displayName ? `Welcome back, ${displayName}.` : 'Welcome back.'}
      action={<PrimaryButton title="Open Dashboard" onPress={() => router.back()} />}
    />
  );
}
