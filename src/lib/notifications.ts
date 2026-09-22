import { apiClient } from './api-client';
import { CreateNotificationInput, Notification } from '@/types/notification';

/**
 * Create a new notification
 */
export async function createNotification(data: CreateNotificationInput): Promise<Notification> {
  return await apiClient.post('/notifications', data);
}

/**
 * Send a notification to a user (alias for createNotification)
 */
export async function sendNotification(data: CreateNotificationInput): Promise<Notification> {
  return createNotification(data);
}

/**
 * Create an event update notification
 */
export async function createEventUpdateNotification(
  userId: string,
  title: string,
  message: string,
  redirectTo: string,
  relatedId: string
): Promise<Notification> {
  return createNotification({
    userId,
    title,
    message,
    type: 'eventUpdates',
    redirectTo,
    relatedId,
  });
}

/**
 * Create a purchase confirmation notification
 */
export async function createPurchaseConfirmationNotification(
  userId: string,
  title: string,
  message: string,
  redirectTo: string,
  relatedId: string
): Promise<Notification> {
  return createNotification({
    userId,
    title,
    message,
    type: 'purchaseConfirmation',
    redirectTo,
    relatedId,
  });
}

/**
 * Create an event reminder notification
 */
export async function createEventReminderNotification(
  userId: string,
  title: string,
  message: string,
  redirectTo: string,
  relatedId: string
): Promise<Notification> {
  return createNotification({
    userId,
    title,
    message,
    type: 'eventReminders',
    redirectTo,
    relatedId,
  });
}

/**
 * Create a chat message notification
 */
export async function createChatMessageNotification(
  userId: string,
  title: string,
  message: string,
  redirectTo: string,
  relatedId: string
): Promise<Notification> {
  return createNotification({
    userId,
    title,
    message,
    type: 'chatMessages',
    redirectTo,
    relatedId,
  });
}

/**
 * Create a group activity notification
 */
export async function createGroupActivityNotification(
  userId: string,
  title: string,
  message: string,
  redirectTo: string,
  relatedId: string
): Promise<Notification> {
  return createNotification({
    userId,
    title,
    message,
    type: 'groupActivities',
    redirectTo,
    relatedId,
  });
}

/**
 * Utility function to generate notification messages
 */
export const notificationMessages = {
  eventUpdates: {
    update: (eventTitle: string) => `"${eventTitle}" has been updated`,
    cancelled: (eventTitle: string) => `"${eventTitle}" has been cancelled`,
    rescheduled: (eventTitle: string) => `"${eventTitle}" has been rescheduled`,
  },
  purchaseConfirmation: {
    ticket: (eventTitle: string) => `Your ticket for "${eventTitle}" has been confirmed`,
    merchandise: (itemName: string) => `Your purchase of "${itemName}" has been confirmed`,
  },
  eventReminders: {
    hour: (eventTitle: string) => `Reminder: "${eventTitle}" starts in 1 hour`,
    day: (eventTitle: string) => `Reminder: "${eventTitle}" starts tomorrow`,
    week: (eventTitle: string) => `Reminder: "${eventTitle}" starts in 1 week`,
  },
  chatMessages: {
    message: (senderName: string) => `New message from ${senderName}`,
    groupMessage: (senderName: string, groupName: string) =>
      `New message from ${senderName} in "${groupName}"`,
  },
  groupActivities: {
    invite: (groupName: string) => `You have been invited to join "${groupName}"`,
    joinRequest: (requesterName: string, groupName: string) =>
      `${requesterName} requested to join "${groupName}"`,
    accepted: (groupName: string) => `Your request to join "${groupName}" has been accepted`,
    newMember: (memberName: string, groupName: string) => `${memberName} joined "${groupName}"`,
  },
};

/**
 * Fetch notification settings for a user
 */
export async function getNotificationSettings(userId: string) {
  return await apiClient.get(`/notifications/settings/${userId}`);
}

/**
 * Update notification settings for a user
 */
export async function updateNotificationSettings(
  userId: string,
  data: Partial<{
    eventUpdates: boolean;
    purchaseConfirmation: boolean;
    eventReminders: boolean;
    chatMessages: boolean;
    groupActivities: boolean;
  }>
) {
  return await apiClient.put(`/notifications/settings/${userId}`, data);
}
