import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';
import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export type NotificationCategoryId = 'all' | 'requests' | 'edited' | 'downloads' | 'duplicated' | 'deleted';
export type NotificationIcon =
  | { family: 'ionicons'; name: ComponentProps<typeof Ionicons>['name'] }
  | { family: 'materialCommunity'; name: ComponentProps<typeof MaterialCommunityIcons>['name'] };

export type NotificationTone = 'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'pink';

export type NotificationItem = {
  id: string;
  category: Exclude<NotificationCategoryId, 'all'>;
  title: string;
  message: string;
  time: string;
  icon: NotificationIcon;
  tone: NotificationTone;
  unread?: boolean;
  badge?: string;
};
