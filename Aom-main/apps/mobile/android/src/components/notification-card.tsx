import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, NotificationTones, Radius, Spacing } from '@/constants/theme';
import type { NotificationItem } from '@/types/notifications';

type Props = { item: NotificationItem };

function NotificationCard({ item }: Props) {
  const tone = NotificationTones[item.tone];
  const iconColor = tone.foreground;

  return (
    <View style={[styles.card, item.unread && styles.unreadCard]}>
      <View style={styles.header}>
        <View style={[styles.iconCircle, { backgroundColor: tone.background }]}>
          {item.icon.family === 'materialCommunity' ? (
            <MaterialCommunityIcons name={item.icon.name} size={20} color={iconColor} />
          ) : (
            <Ionicons name={item.icon.name} size={20} color={iconColor} />
          )}
        </View>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <View style={styles.meta}>
          {item.badge ? <Text style={styles.badge}>{item.badge}</Text> : null}
          <Text style={styles.time}>{item.time}</Text>
          {item.unread ? <View style={styles.unreadDot} /> : null}
        </View>
      </View>
      <Text style={styles.message}>{item.message}</Text>
    </View>
  );
}

export default memo(NotificationCard);

const styles = StyleSheet.create({
  card: {
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.surface,
  },
  unreadCard: { backgroundColor: '#F0F6FF', borderColor: '#CFE0F3' },
  header: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  iconCircle: { width: 36, height: 36, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: Colors.navy, fontSize: 15, fontWeight: '600' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  time: { color: '#5F7394', fontSize: 12 },
  badge: {
    color: Colors.teal,
    backgroundColor: '#E2F4F0',
    overflow: 'hidden',
    borderRadius: Radius.small,
    paddingHorizontal: 7,
    paddingVertical: 3,
    fontSize: 11,
    fontWeight: '600',
  },
  unreadDot: { width: 8, height: 8, borderRadius: Radius.pill, backgroundColor: '#00B878', marginLeft: 2 },
  message: { marginTop: Spacing.three, color: Colors.navy, fontSize: 14, lineHeight: 20 },
});
