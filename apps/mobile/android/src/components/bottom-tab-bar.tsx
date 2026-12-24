import { Image, type ImageSource } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import account from '@/dummydata/account.json';

export type TabName = 'home' | 'requests' | 'alerts' | 'account';

type Tab = { name: TabName; title: string; icon: ImageSource; activeIcon: ImageSource };

export const TABS: Tab[] = [
  {
    name: 'home',
    title: 'Home',
    icon: require('../../assets/images/tabs/home.svg'),
    activeIcon: require('../../assets/images/tabs/home-active.svg'),
  },
  {
    name: 'requests',
    title: 'Requests',
    icon: require('../../assets/images/tabs/requests.svg'),
    activeIcon: require('../../assets/images/tabs/requests-active.svg'),
  },
  {
    name: 'alerts',
    title: 'Alerts',
    icon: require('../../assets/images/tabs/alerts.svg'),
    activeIcon: require('../../assets/images/tabs/alerts-active.svg'),
  },
  {
    name: 'account',
    title: 'Account',
    icon: require('../../assets/images/tabs/account.svg'),
    activeIcon: require('../../assets/images/tabs/account-active.svg'),
  },
];

export const TAB_BAR_HEIGHT = 72;

/** Same look as the real tab bar, for screens that live outside the tab navigator. */
export function BottomTabBar({ active }: { active: TabName }) {
  const insets = useSafeAreaInsets();
  // TODO: read the unread count from the notifications API.
  const hasUnreadAlerts = account.unreadAlerts > 0;

  return (
    <View
      style={[
        styles.bar,
        { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: 8 + insets.bottom },
      ]}
    >
      {TABS.map(({ name, title, icon, activeIcon }) => {
        const focused = name === active;
        return (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={() => router.navigate(`/${name}`)}
            style={[styles.item, focused && styles.itemActive]}
          >
            <View>
              <Image source={focused ? activeIcon : icon} style={styles.icon} />
              {name === 'alerts' && hasUnreadAlerts ? <View style={styles.dot} /> : null}
            </View>
            <Text style={[styles.label, focused && styles.labelActive]}>{title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: Colors.surface,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 5,
    borderRadius: 12,
  },
  itemActive: {
    backgroundColor: 'rgba(231, 246, 242, 0.5)',
  },
  icon: {
    width: 22,
    height: 22,
  },
  dot: {
    position: 'absolute',
    top: 0,
    left: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.teal,
  },
  label: {
    color: Colors.tabInactive,
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 15,
  },
  labelActive: {
    color: Colors.teal,
    fontWeight: '600',
  },
});
