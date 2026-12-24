import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { useRequests, type RequestRecord } from '@/lib/requests-store';

const BADGES: Record<string, { background: string; color: string }> = {
  NBFC: { background: '#E3EDFB', color: '#1E4E8C' },
  Society: { background: Colors.mint, color: Colors.mintText },
  Merchant: { background: '#FDEBDD', color: '#B35A12' },
};

// TODO: wire up the filter sheet.
export default function RequestsScreen() {
  const [query, setQuery] = useState('');
  const all = useRequests();

  const term = query.trim().toLowerCase();
  const requests = all.filter(
    (request) =>
      !term ||
      [request.entity, request.bank, request.branch].some((value) =>
        value.toLowerCase().includes(term),
      ),
  );

  return (
    <Screen header={<AppHeader title="All requests" back={false} />}>
      <View style={styles.page}>
        <View style={styles.intro}>
          <Text style={styles.heading}>All Requests</Text>
          <View style={styles.subRow}>
            <Text style={styles.subheading}>All requests at a glance</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/new-request')}
              style={({ pressed }) => [styles.add, pressed && styles.pressed]}
            >
              <Ionicons name="add" size={20} color={Colors.white} />
              <Text style={styles.addText}>Add Request</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.toolbar}>
          <View style={styles.search}>
            <Ionicons name="search-outline" size={20} color={Colors.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Entity, bank or branch"
              placeholderTextColor={Colors.placeholder}
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset search"
            onPress={() => setQuery('')}
            style={({ pressed }) => [styles.reset, pressed && styles.pressed]}
          >
            <Ionicons name="refresh" size={16} color={Colors.placeholder} />
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter requests"
            style={({ pressed }) => [styles.filter, pressed && styles.pressed]}
          >
            <Ionicons name="options-outline" size={20} color={Colors.teal} />
          </Pressable>
        </View>

        <View style={styles.list}>
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
          {requests.length === 0 ? <Text style={styles.empty}>No results found.</Text> : null}
        </View>
      </View>
    </Screen>
  );
}

function RequestCard({ request }: { request: RequestRecord }) {
  const badge = BADGES[request.type] ?? BADGES.NBFC;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({
          pathname: '/request-details',
          params: { id: request.id },
        })
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.cardBody}>
        <View style={styles.titleRow}>
          <Text style={styles.entity} numberOfLines={1}>
            {request.entity}
          </Text>
          <View style={[styles.badge, { backgroundColor: badge.background }]}>
            <Text style={[styles.badgeText, { color: badge.color }]}>{request.type}</Text>
          </View>
        </View>
        <Text style={styles.bank}>
          {request.bank} · {request.branch}
        </Text>
        <Text style={styles.meta}>
          {request.services} · {request.date}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.navy} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: 16,
  },
  intro: {
    gap: 12,
  },
  heading: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 34,
  },
  subheading: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  search: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  searchInput: {
    flex: 1,
    padding: 0,
    color: Colors.navy,
    fontSize: 13,
  },
  reset: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: Colors.tableHeader,
  },
  resetText: {
    color: Colors.placeholder,
    fontSize: 12,
    fontWeight: '500',
  },
  filter: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  pressed: {
    opacity: 0.8,
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 16,
    backgroundColor: Colors.surface,
  },
  cardBody: {
    flex: 1,
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  entity: {
    flexShrink: 1,
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 14,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  add: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: Colors.teal,
  },
  addText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  bank: {
    color: Colors.navy,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  meta: {
    color: Colors.textSecondary,
    fontSize: 10,
    lineHeight: 14,
  },
  empty: {
    paddingVertical: 24,
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
});
