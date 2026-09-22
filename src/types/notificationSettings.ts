import { z } from 'zod';

export const NotificationSettingsSchema = z.object({
  id: z.string().uuid().optional(),
  userId: z.string().uuid(),
  eventUpdates: z.boolean().default(true),
  socialUpdates: z.boolean().default(true),
  birthdayNotifications: z.boolean().default(true),
  purchaseConfirmation: z.boolean().default(true),
  eventReminders: z.boolean().default(true),
  chatMessages: z.boolean().default(true),
  groupActivities: z.boolean().default(true),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type NotificationSettings = z.infer<typeof NotificationSettingsSchema>;
