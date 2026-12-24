import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AuthHeading, AuthLayout, backToLogin } from '@/components/auth-layout';
import { PrimaryButton } from '@/components/primary-button';
import { Colors } from '@/constants/theme';

export default function ResetLinkExpiredScreen() {
  return (
    <AuthLayout cardStyle={styles.card}>
      <AuthHeading
        title="Reset link unavailable"
        subtitle="This link has expired or has already been used. Request a new link to reset your password."
      />
      <Text style={styles.note}>Use the email address registered to your Super Admin account.</Text>
      <View style={styles.actions}>
        <PrimaryButton
          title="Request a new link"
          onPress={() => router.replace('/forgot-password')}
        />
        <PrimaryButton title="Back to login" variant="outline" onPress={backToLogin} />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 360,
  },
  note: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    gap: 16,
  },
});
