'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getNotificationSettings, updateNotificationSettings } from '@/lib/notifications';
import { NotificationSettings } from '@/types/notificationSettings';
import {
  ArrowLeft,
  Bell,
  MessageSquare,
  Calendar,
  Users,
  Heart,
  Cake,
  ShoppingBag,
  Loader2,
} from 'lucide-react';

interface NotificationSettingsModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Switch } from '../ui/Switch';

const NotificationSettingsPage = ({ isOpen, onClose }: NotificationSettingsModalProps) => {
  const { user } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState<Partial<NotificationSettings> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    const load = async () => {
      try {
        const res = await getNotificationSettings(user.id);
        const payload = res?.data ?? res;
        setSettings(payload);
      } catch (err) {
        toast.error('Failed to load notification settings');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.id]);

  const toggle = (key: keyof NotificationSettings) => {
    if (!settings) return;
    setSettings(prev => ({ ...prev, [key]: !prev?.[key] }));
  };

  const handleSave = async () => {
    if (!user?.id || !settings) return;
    setSaving(true);
    try {
      await updateNotificationSettings(user.id, settings);
      toast.success('Notification preferences saved!');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
        </div>

        <div className="space-y-6">
          {/* Events Section */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Events
              </CardTitle>
              <CardDescription>
                Manage updates for your attended and scheduled events
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Event Updates</p>
                  <p className="text-xs text-muted-foreground">
                    Receive updates about events you&lsquo;re attending
                  </p>
                </div>
                <Switch
                  checked={!!settings?.eventUpdates}
                  onCheckedChange={() => toggle('eventUpdates')}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Event Reminders</p>
                  <p className="text-xs text-muted-foreground">
                    Reminders before your events start
                  </p>
                </div>
                <Switch
                  checked={!!settings?.eventReminders}
                  onCheckedChange={() => toggle('eventReminders')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Section */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Social
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Social Activity</p>
                  <p className="text-xs text-muted-foreground">
                    Follows, likes and other social interactions
                  </p>
                </div>
                <Switch
                  checked={!!settings?.socialUpdates}
                  onCheckedChange={() => toggle('socialUpdates')}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Birthday Notifications</p>
                  <p className="text-xs text-muted-foreground">
                    Get notified when friends have birthdays
                  </p>
                </div>
                <Switch
                  checked={!!settings?.birthdayNotifications}
                  onCheckedChange={() => toggle('birthdayNotifications')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Messages & Groups */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Communication
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Chat Messages</p>
                  <p className="text-xs text-muted-foreground">
                    New message alerts from conversations
                  </p>
                </div>
                <Switch
                  checked={!!settings?.chatMessages}
                  onCheckedChange={() => toggle('chatMessages')}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Group Activities</p>
                  <p className="text-xs text-muted-foreground">Invites and group updates</p>
                </div>
                <Switch
                  checked={!!settings?.groupActivities}
                  onCheckedChange={() => toggle('groupActivities')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Transactions */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-primary" />
                Transactions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Purchase Confirmations</p>
                  <p className="text-xs text-muted-foreground">Order and ticket confirmations</p>
                </div>
                <Switch
                  checked={!!settings?.purchaseConfirmation}
                  onCheckedChange={() => toggle('purchaseConfirmation')}
                />
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleSave}
            className="w-full h-12 text-md font-semibold"
            disabled={saving}
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Saving...
              </span>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettingsPage;
