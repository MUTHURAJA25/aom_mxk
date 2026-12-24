import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { BottomTabBar } from '@/components/bottom-tab-bar';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import data from '@/dummydata/users.json';

// Relative column widths, from the design (Name, User Type, Joined, Last login).
const COLUMNS = [128, 64, 56, 76] as const;
/** Roughly ten rows are visible; more rows scroll inside the table. */
const TABLE_BODY_HEIGHT = 560;

type User = (typeof data.users)[number];

// TODO: load users from the users API.
export default function UserManagementScreen() {
  return (
    <View style={styles.root}>
      <Screen header={<AppHeader title="User Management" />}>
        <View style={styles.page}>
          <View style={styles.intro}>
            <Text style={styles.heading}>Registered users</Text>
            <Text style={styles.subheading}>View all users registered on the platform.</Text>
          </View>

          <View style={styles.table}>
            <View style={[styles.row, styles.headerRow]}>
              {['Name', 'User Type', 'Joined', 'Last login'].map((title, index) => (
                <View key={title} style={{ flex: COLUMNS[index], paddingHorizontal: 4 }}>
                  <Text style={styles.headerText}>{title}</Text>
                </View>
              ))}
            </View>

            <ScrollView style={{ maxHeight: TABLE_BODY_HEIGHT }} nestedScrollEnabled>
              {data.users.map((user, index) => (
                <UserRow key={user.id} user={user} divider={index > 0} />
              ))}
            </ScrollView>
          </View>
        </View>
      </Screen>
      <BottomTabBar active="account" />
    </View>
  );
}

function UserRow({ user, divider }: { user: User; divider: boolean }) {
  const internal = user.type === 'Internal';
  return (
    <View style={[styles.row, styles.bodyRow, divider && styles.rowDivider]}>
      <View style={{ flex: COLUMNS[0], paddingHorizontal: 4 }}>
        <Text style={styles.name} numberOfLines={1}>
          {user.name}
        </Text>
        <Text style={styles.email} numberOfLines={1}>
          {user.email}
        </Text>
      </View>
      <View
        style={{
          flex: COLUMNS[1],
          paddingHorizontal: 4,
          alignItems: 'flex-start',
        }}
      >
        <View style={[styles.badge, internal ? styles.badgeInternal : styles.badgeUser]}>
          <Text
            style={[styles.badgeText, internal ? styles.badgeTextInternal : styles.badgeTextUser]}
          >
            {user.type}
          </Text>
        </View>
      </View>
      <View style={{ flex: COLUMNS[2], paddingHorizontal: 4 }}>
        <Text style={styles.date}>{user.joined}</Text>
      </View>
      <View style={{ flex: COLUMNS[3], paddingHorizontal: 4 }}>
        <Text style={styles.date}>{user.lastLogin}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  page: {
    gap: 16,
  },
  intro: {
    gap: 4,
  },
  heading: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 34,
  },
  subheading: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  table: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.tableBorder,
    borderRadius: 16,
    backgroundColor: Colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRow: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: Colors.tableHeader,
  },
  headerText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  bodyRow: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: Colors.surface,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.tableBorder,
  },
  name: {
    color: Colors.ink,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 17,
  },
  email: {
    color: Colors.textSecondary,
    fontSize: 11,
    lineHeight: 15,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeInternal: {
    backgroundColor: '#DCE9F7',
  },
  badgeUser: {
    backgroundColor: Colors.mint,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 15,
  },
  badgeTextInternal: {
    color: '#1E4E8C',
  },
  badgeTextUser: {
    color: Colors.mintText,
  },
  date: {
    color: Colors.textMuted,
    fontSize: 11,
    lineHeight: 15,
  },
});
