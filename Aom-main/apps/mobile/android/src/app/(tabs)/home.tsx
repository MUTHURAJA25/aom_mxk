import { Image, type ImageSource } from 'expo-image';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AppHeader } from '@/components/app-header';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import home from '@/dummydata/home.json';
import loginResponse from '@/dummydata/login-response.json';
import { useSession } from '@/lib/session';

const SUMMARY_TILES: { key: keyof typeof home.summary; label: string; icon: ImageSource }[] = [
  {
    key: 'addedThisWeek',
    label: 'Added\nthis week',
    icon: require('../../../assets/images/dashboard/added.svg'),
  },
  { key: 'banks', label: 'Banks', icon: require('../../../assets/images/dashboard/banks.svg') },
  {
    key: 'branches',
    label: 'Branches',
    icon: require('../../../assets/images/dashboard/branches.svg'),
  },
];

// Relative column widths of the coverage table, from the design (Bank, NBFC, Society, Merchant, Total).
const COLUMNS = [119, 46, 58, 72, 60] as const;
/** Five rows are visible; more rows scroll inside the table. */
const TABLE_BODY_HEIGHT = 284;

export default function HomeScreen() {
  // The User tab's sign-in isn't connected to the API yet, so it has no session.
  const userName = useSession()?.user.name ?? loginResponse.data.user.name;
  const rows = home.bankCoverage.map((row) => ({
    ...row,
    total: row.nbfc + row.society + row.merchant,
  }));
  const sum = (key: 'nbfc' | 'society' | 'merchant' | 'total') =>
    rows.reduce((total, row) => total + row[key], 0);

  return (
    <Screen header={<AppHeader />}>
      <View style={styles.page}>
        <Text style={styles.heading}>Welcome, {userName}!</Text>
        <Text style={styles.subheading}>All requests at a glance</Text>

        <View style={styles.summary}>
          <View style={styles.summaryTop}>
            <View style={styles.summaryTotal}>
              <Text style={styles.summaryLabel}>All Requests</Text>
              <Text style={styles.summaryValue}>{home.summary.total}</Text>
            </View>
            <View style={styles.activity}>
              <Image
                source={require('../../../assets/images/dashboard/activity.svg')}
                style={styles.activityIcon}
              />
            </View>
          </View>
          <View style={styles.tiles}>
            {SUMMARY_TILES.map((tile) => (
              <View key={tile.key} style={styles.tile}>
                <Image source={tile.icon} style={styles.tileIcon} />
                <View style={styles.tileText}>
                  <Text style={styles.tileLabel}>{tile.label}</Text>
                  <Text style={styles.tileValue}>{home.summary[tile.key]}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/user-management')}
          style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}>
          <View style={styles.shortcutIcon}>
            <Image
              source={require('../../../assets/images/dashboard/users.svg')}
              style={styles.usersIcon}
            />
          </View>
          <View style={styles.shortcutText}>
            <Text style={styles.shortcutTitle}>User Management</Text>
            <Text style={styles.shortcutSubtitle}>View registered users</Text>
          </View>
          <Image
            source={require('../../../assets/images/dashboard/chevron.svg')}
            style={styles.chevron}
          />
        </Pressable>

        <View style={styles.coverage}>
          <View style={styles.coverageHeader}>
            <Text style={styles.coverageTitle}>Bank Coverage Overview</Text>
            <Text style={styles.coverageSubtitle}>Compare coverage across your network</Text>
          </View>

          <View style={styles.table}>
            <Row style={styles.headerRow}>
              <Cell first>
                <Text style={styles.headerText}>Bank</Text>
              </Cell>
              {['NBFC', 'Society', 'Merchant', 'Total'].map((title, index) => (
                <Cell key={title} index={index + 1}>
                  <Text style={styles.headerText}>{title}</Text>
                </Cell>
              ))}
            </Row>

            <ScrollView style={{ maxHeight: TABLE_BODY_HEIGHT }} nestedScrollEnabled>
              {rows.map((row, index) => (
                <Row key={row.id} style={[styles.bodyRow, index > 0 && styles.rowDivider]}>
                  <Cell first>
                    <Text style={styles.bankName} numberOfLines={1}>
                      {row.bank}
                    </Text>
                    <Text style={styles.stakeholder} numberOfLines={1}>
                      {row.stakeholder}
                    </Text>
                  </Cell>
                  <Cell index={1}>
                    <Text style={styles.count}>{row.nbfc}</Text>
                  </Cell>
                  <Cell index={2}>
                    <Text style={styles.count}>{row.society}</Text>
                  </Cell>
                  <Cell index={3}>
                    <Text style={[styles.count, styles.countMuted]}>{row.merchant}</Text>
                  </Cell>
                  <Cell index={4}>
                    <Text style={styles.total}>{row.total}</Text>
                  </Cell>
                </Row>
              ))}
            </ScrollView>

            <Row style={styles.footerRow}>
              <Cell first>
                <Text style={styles.footerText}>{rows.length} shown</Text>
              </Cell>
              {(['nbfc', 'society', 'merchant', 'total'] as const).map((key, index) => (
                <Cell key={key} index={index + 1}>
                  <Text style={styles.footerText}>{sum(key)}</Text>
                </Cell>
              ))}
            </Row>
          </View>
        </View>
      </View>
    </Screen>
  );
}

function Row({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

function Cell({
  first,
  index = 0,
  children,
}: {
  first?: boolean;
  index?: number;
  children: ReactNode;
}) {
  return (
    <View style={[first ? styles.firstCell : styles.cell, { flex: COLUMNS[index] }]}>
      {children}
    </View>
  );
}

const tileOverlay = 'rgba(10, 34, 74, 0.25)';

const styles = StyleSheet.create({
  page: {
    gap: 20,
  },
  heading: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 36,
  },
  subheading: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  summary: {
    gap: 16,
    padding: 16,
    borderRadius: 24,
    backgroundImage: 'linear-gradient(217.69deg, rgb(31, 255, 131) -41.43%, rgb(0, 101, 196) 72.23%)',
    boxShadow: '0px 1px 1px rgba(0, 0, 0, 0.05)',
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryTotal: {
    gap: 4,
  },
  summaryLabel: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
  },
  summaryValue: {
    color: Colors.white,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
    letterSpacing: -0.3,
  },
  activity: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: tileOverlay,
  },
  activityIcon: {
    width: 22,
    height: 22,
  },
  tiles: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: tileOverlay,
  },
  tileIcon: {
    width: 40,
    height: 40,
  },
  tileText: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  tileLabel: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 12,
    textAlign: 'center',
  },
  tileValue: {
    color: Colors.white,
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 26,
  },
  shortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 16,
    backgroundColor: Colors.surface,
  },
  pressed: {
    opacity: 0.8,
  },
  shortcutIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.tealTint,
  },
  usersIcon: {
    width: 21,
    height: 21,
  },
  shortcutText: {
    flex: 1,
    gap: 3,
  },
  shortcutTitle: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  shortcutSubtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  chevron: {
    width: 20,
    height: 20,
  },
  coverage: {
    gap: 16,
    paddingTop: 17,
    paddingHorizontal: 1,
    paddingBottom: 1,
    borderWidth: 1,
    borderColor: 'rgba(203, 213, 225, 0.7)',
    borderRadius: 24,
    backgroundColor: Colors.surface,
  },
  coverageHeader: {
    gap: 4,
    paddingHorizontal: 16,
  },
  coverageTitle: {
    color: Colors.ink,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  coverageSubtitle: {
    color: Colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  table: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(203, 213, 225, 0.4)',
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  firstCell: {
    paddingLeft: 12,
    paddingRight: 4,
  },
  cell: {
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  headerRow: {
    paddingVertical: 12,
    backgroundColor: Colors.tableHeader,
  },
  headerText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  bodyRow: {
    height: 57,
    backgroundColor: Colors.surface,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.tableBorder,
  },
  bankName: {
    color: Colors.ink,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
  },
  stakeholder: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  count: {
    color: Colors.ink,
    fontSize: 14,
    lineHeight: 20,
  },
  countMuted: {
    color: Colors.textMuted,
  },
  total: {
    color: Colors.ink,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  footerRow: {
    paddingVertical: 12,
    backgroundColor: Colors.mint,
  },
  footerText: {
    color: Colors.mintText,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
});
