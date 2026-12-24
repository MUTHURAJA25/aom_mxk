import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import account from '@/dummydata/account.json';
import loginResponse from '@/dummydata/login-response.json';
import { useSession } from '@/lib/session';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function AccountScreen() {
  // The User tab's sign-in isn't connected to the API yet, so it has no session.
  const { name, email } = useSession()?.user ?? loginResponse.data.user;

  return (
    <Screen header={<AppHeader title="Account" back={false} />}>
      <View style={styles.page}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(name)}</Text>
          </View>
          <View style={styles.profileText}>
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            <Text style={styles.role}>{account.role}</Text>
          </View>
        </View>

        <View style={styles.details}>
          <Text style={styles.sectionTitle}>Profile details</Text>
          <View style={styles.card}>
            <View style={styles.emailRow}>
              <View style={styles.emailText}>
                <Text style={styles.emailLabel}>Sign-in email</Text>
                <Text style={styles.emailValue}>{email}</Text>
              </View>
              {account.emailVerified ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Verified</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.divider} />
            <InfoRow label="Role" value={account.role} />
            <View style={styles.divider} />
            <InfoRow label="Workspace" value={account.workspace} />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/sign-out')}
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}>
          <Image
            source={require('../../../assets/images/account/logout.svg')}
            style={styles.signOutIcon}
          />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: 20,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: Colors.tealTint,
  },
  avatarText: {
    color: Colors.teal,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: Colors.navy,
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  role: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  details: {
    gap: 10,
  },
  sectionTitle: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  card: {
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 16,
    backgroundColor: Colors.surface,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  emailText: {
    flex: 1,
    gap: 4,
  },
  emailLabel: {
    color: '#475A6C',
    fontSize: 13,
    lineHeight: 18,
  },
  emailValue: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 100,
    backgroundColor: Colors.tealTint,
  },
  badgeText: {
    color: Colors.teal,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
  },
  infoLabel: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  infoValue: {
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  signOut: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 26,
    backgroundColor: Colors.surface,
  },
  pressed: {
    opacity: 0.8,
  },
  signOutIcon: {
    width: 28,
    height: 28,
  },
  signOutText: {
    color: Colors.teal,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
});
