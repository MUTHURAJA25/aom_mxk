import { StyleSheet, Text } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';

export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <Screen header={<AppHeader />}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>Coming soon.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '700',
  },
  message: {
    marginTop: 12,
    color: Colors.textSecondary,
    fontSize: 14,
  },
});
