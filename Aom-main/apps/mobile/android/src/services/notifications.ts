import { apiRequest } from '@/services/api-client';
import type { NotificationCategoryId, NotificationItem } from '@/types/notifications';

type ApiNotification = {
  id: number;
  sender_id: number;
  object_id: number | null;
  action: string;
  message: string;
  is_opened: boolean;
  created_at: string;
};

type NotificationsResponse = {
  status: true;
  statusCode: number;
  message: string;
  count: number;
  data: ApiNotification[];
};

export async function getNotifications(): Promise<NotificationItem[]> {
  const response = await apiRequest<NotificationsResponse>('/notifications/');
  return response.data.map(toNotificationItem);
}

function toNotificationItem(notification: ApiNotification): NotificationItem {
  const category = getCategory(notification);
  const titleByCategory: Record<Exclude<NotificationCategoryId, 'all'>, string> = {
    requests: getRequestTitle(notification),
    edited: 'Request edited',
    downloads: 'Data downloaded',
    duplicated: 'Duplicate request',
    deleted: 'Request deleted',
  };

  const iconByCategory: Record<Exclude<NotificationCategoryId, 'all'>, NotificationItem['icon']> = {
    requests: { family: 'ionicons', name: 'checkmark-circle-outline' },
    edited: { family: 'materialCommunity', name: 'pencil-outline' },
    downloads: { family: 'materialCommunity', name: 'tray-arrow-down' },
    duplicated: { family: 'ionicons', name: 'copy-outline' },
    deleted: { family: 'ionicons', name: 'trash-outline' },
  };
  const toneByCategory: Record<Exclude<NotificationCategoryId, 'all'>, NotificationItem['tone']> = {
    requests: 'green',
    edited: 'yellow',
    downloads: 'purple',
    duplicated: 'pink',
    deleted: 'red',
  };

  return {
    id: String(notification.id),
    category,
    title: titleByCategory[category],
    message: notification.message,
    time: notification.created_at,
    icon: iconByCategory[category],
    tone: toneByCategory[category],
    unread: !notification.is_opened,
    badge: notification.is_opened ? undefined : 'New',
  };
}

function getCategory(notification: ApiNotification): Exclude<NotificationCategoryId, 'all'> {
  if (notification.action === 'duplicate_attempt') {
    return 'duplicated';
  }
  if (notification.action === 'download_attempt') {
    return 'downloads';
  }

  const message = notification.message.trim().toLowerCase();
  if (/\bupdated\b/.test(message)) {
    return 'edited';
  }
  if (/\bdeleted\b/.test(message)) {
    return 'deleted';
  }

  return 'requests';
}

function getRequestTitle(notification: ApiNotification) {
  if (notification.action === 'password_request') {
    return 'Password request';
  }
  if (/\badded\b/.test(notification.message.toLowerCase())) {
    return 'Request created';
  }
  return 'Request notification';
}
