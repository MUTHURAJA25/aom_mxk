import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/app-header';
import NotificationCard from '@/components/notification-card';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getNotifications } from '@/services/notifications';
import type { NotificationCategoryId, NotificationItem } from '@/types/notifications';

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategoryId>('all');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadNotifications = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      setNotifications(await getNotifications());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load notifications.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void Promise.resolve().then(() => loadNotifications());
    }, [loadNotifications]),
  );

  const notificationCategories = useMemo(() => [
    { id: 'all' as const, label: 'All', count: notifications.length },
    { id: 'requests' as const, label: 'Requests', count: notifications.filter((item) => item.category === 'requests').length },
    { id: 'edited' as const, label: 'Edited', count: notifications.filter((item) => item.category === 'edited').length },
    { id: 'downloads' as const, label: 'Download', count: notifications.filter((item) => item.category === 'downloads').length },
    { id: 'duplicated' as const, label: 'Duplicate', count: notifications.filter((item) => item.category === 'duplicated').length },
    { id: 'deleted' as const, label: 'Deleted', count: notifications.filter((item) => item.category === 'deleted').length },
  ], [notifications]);
  const visibleNotifications = useMemo(
    () => selectedCategory === 'all'
      ? notifications
      : notifications.filter((item) => item.category === selectedCategory),
    [notifications, selectedCategory],
  );
  const listHeader = useMemo(
    () => (
      <NotificationListHeader
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        categories={notificationCategories}
        error={error}
        onRetry={() => void loadNotifications()}
      />
    ),
    [error, loadNotifications, notificationCategories, selectedCategory],
  );
  const renderNotification = useCallback(
    ({ item }: { item: NotificationItem }) => <NotificationCard item={item} />,
    [],
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <AppHeader
        title={selectedCategory === 'all' ? 'Notifications' : 'Request notifications'}
        back={false}
      />
      <FlatList
        data={visibleNotifications}
        renderItem={renderNotification}
        keyExtractor={keyExtractor}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={loading ? <LoadingState /> : error ? <View /> : <EmptyState selectedCategory={selectedCategory} />}
        ItemSeparatorComponent={NotificationSeparator}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadNotifications(true)} tintColor={Colors.teal} colors={[Colors.teal]} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={5}
      />
    </View>
  );
}

function NotificationListHeader({
  selectedCategory,
  onSelectCategory,
  categories,
  error,
  onRetry,
}: {
  selectedCategory: NotificationCategoryId;
  onSelectCategory: (category: NotificationCategoryId) => void;
  categories: { id: NotificationCategoryId; label: string; count: number }[];
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <View>
      <Text style={styles.heading}>Notifications</Text>
      <Text style={styles.description}>
        Requests Added, Edited, Deleted, Downloaded and Duplicate status notifications
      </Text>
      {error ? <ErrorState message={error} onRetry={onRetry} /> : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroller}
        contentContainerStyle={styles.categoryRow}>
        {categories.map((category) => {
          const selected = selectedCategory === category.id;
          return (
            <Pressable
              key={category.id}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => onSelectCategory(category.id)}
              style={[styles.category, selected && styles.categorySelected]}>
              <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>
                {category.label} ({category.count})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function EmptyState({ selectedCategory }: { selectedCategory: NotificationCategoryId }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="notifications-off-outline" size={32} color={Colors.teal} />
      </View>
      <Text style={styles.emptyText}>{selectedCategory === 'all' ? 'No notifications yet' : `No ${selectedCategory} notifications`}</Text>
    </View>
  );
}

function LoadingState() {
  return <ActivityIndicator accessibilityLabel="Loading notifications" color={Colors.teal} style={styles.state} />;
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.state}>
      <Text style={styles.stateMessage}>{message}</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}

function NotificationSeparator() {
  return <View style={styles.separator} />;
}

function keyExtractor(item: NotificationItem) {
  return item.id;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  listContent: { flexGrow: 1, paddingHorizontal: Spacing.six, paddingTop: Spacing.six, paddingBottom: Spacing.four },
  heading: {
    marginTop: Spacing.four,
    color: Colors.navy,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
  },
  description: {
    marginTop: Spacing.four,
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  categoryScroller: {
    flexGrow: 0,
    marginTop: Spacing.four,
    marginBottom: Spacing.four,
    marginHorizontal: -Spacing.six,
  },
  categoryRow: { alignItems: 'stretch', paddingHorizontal: Spacing.six },
  category: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    marginRight: Spacing.two,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  categorySelected: { borderBottomColor: Colors.teal },
  categoryText: { color: '#526787', fontSize: 12, fontWeight: '500' },
  categoryTextSelected: { color: Colors.teal },
  separator: { height: Spacing.three },
  emptyState: { alignItems: 'center', paddingTop: 88 },
  state: { alignItems: 'center', paddingTop: 40, paddingHorizontal: Spacing.four },
  stateMessage: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center' },
  retry: { marginTop: Spacing.three, paddingHorizontal: Spacing.four, paddingVertical: Spacing.two },
  retryText: { color: Colors.teal, fontSize: 14, fontWeight: '600' },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: Radius.pill,
    backgroundColor: '#EAF6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { marginTop: Spacing.four, color: Colors.navy, fontSize: 20, fontWeight: '700' },
});
