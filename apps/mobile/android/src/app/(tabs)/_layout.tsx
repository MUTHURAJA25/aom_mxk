import { Image, type ImageSource } from 'expo-image';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import account from '@/dummydata/account.json';

type Tab = { name: string; title: string; icon: ImageSource; activeIcon: ImageSource };

const TABS: Tab[] = [
  {
    name: 'home',
    title: 'Home',
    icon: require('../../../assets/images/tabs/home.svg'),
    activeIcon: require('../../../assets/images/tabs/home-active.svg'),
  },
  {
    name: 'requests',
    title: 'Requests',
    icon: require('../../../assets/images/tabs/requests.svg'),
    activeIcon: require('../../../assets/images/tabs/requests-active.svg'),
  },
  {
    name: 'alerts',
    title: 'Alerts',
    icon: require('../../../assets/images/tabs/alerts.svg'),
    activeIcon: require('../../../assets/images/tabs/alerts-active.svg'),
  },
  {
    name: 'account',
    title: 'Account',
    icon: require('../../../assets/images/tabs/account.svg'),
    activeIcon: require('../../../assets/images/tabs/account-active.svg'),
  },
];

const BAR_HEIGHT = 72;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  // TODO: read the unread count from the notifications API.
  const hasUnreadAlerts = account.unreadAlerts > 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveBackgroundColor: 'rgba(231, 246, 242, 0.5)',
        tabBarStyle: {
          height: BAR_HEIGHT + insets.bottom,
          paddingTop: 8,
          paddingBottom: 8 + insets.bottom,
          paddingHorizontal: 8,
          borderTopWidth: 0,
          backgroundColor: Colors.surface,
        },
        tabBarItemStyle: { borderRadius: 12, paddingVertical: 5, gap: 4 },
      }}>
      {TABS.map(({ name, title, icon, activeIcon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarLabel: ({ focused }) => (
              <Text style={[styles.label, focused && styles.labelActive]}>{title}</Text>
            ),
            tabBarIcon: ({ focused }) => (
              <View>
                <Image source={focused ? activeIcon : icon} style={styles.icon} />
                {name === 'alerts' && hasUnreadAlerts ? <View style={styles.dot} /> : null}
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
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
