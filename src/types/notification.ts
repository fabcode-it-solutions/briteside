import { z } from 'zod';

export type NotificationType = {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  redirectTo?: string;
  relatedId?: string;
  replyId?: string;
  metadata?: {
    replyId?: string;
    discussionId?: string;
  } & Record<string, unknown>;
  createdAt: string;
  isRead: boolean;
};

export const NotificationSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string(),
  message: z.string(),
  type: z.enum([
    'eventUpdates',
    'purchaseConfirmation',
    'eventReminders',
    'chatMessages',
    'groupActivities',
    'follow_request',
    'video_chat_request',
    'birthday_notification',
  ]),
  redirectTo: z.string(),
  relatedId: z.string().uuid(),
  replyId: z.string().uuid().optional(),
  metadata: z
    .object({
      replyId: z.string().uuid().optional(),
      discussionId: z.string().uuid().optional(),
    })
    .passthrough()
    .optional(),
  isRead: z.boolean(),
  createdAt: z.string().datetime(),
});

export type Notification = z.infer<typeof NotificationSchema>;

export const CreateNotificationSchema = z.object({
  userId: z.string().uuid(),
  title: z.string(),
  message: z.string(),
  type: z.enum([
    'eventUpdates',
    'purchaseConfirmation',
    'eventReminders',
    'chatMessages',
    'groupActivities',
  ]),
  redirectTo: z.string(),
  relatedId: z.string().uuid(),
  replyId: z.string().uuid().optional(),
  metadata: z
    .object({
      replyId: z.string().uuid().optional(),
      discussionId: z.string().uuid().optional(),
    })
    .passthrough()
    .optional(),
});

export type CreateNotificationInput = z.infer<typeof CreateNotificationSchema>;

export const UpdateNotificationSchema = z.object({
  isRead: z.boolean().optional(),
});

export type UpdateNotificationInput = z.infer<typeof UpdateNotificationSchema>;
