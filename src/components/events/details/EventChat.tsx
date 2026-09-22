'use client';

import { useRouter } from 'next/navigation';

import { ArrowLeft, Send, Calendar, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ScrollArea } from '@/components/ui/SocialArea';
import { Avatar, AvatarFallback } from '@/components/ui/Avatar';
import { Input } from '@/components/ui/Input';

/* ------------------------------------------------------------------ */
/* Mock Event Data */
/* ------------------------------------------------------------------ */

const eventDetails: Record<
  string,
  {
    id: number;
    name: string;
    location: string;
    date: string;
    time: string;
    image: string;
  }
> = {
  '1': {
    id: 1,
    name: 'Summer Music Festival',
    location: 'Central Park',
    date: '2025-07-15',
    time: '18:00',
    image:
      'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=500&q=80',
  },
  '2': {
    id: 2,
    name: 'Tech Conference 2025',
    location: 'Convention Center',
    date: '2025-06-20',
    time: '09:00',
    image:
      'https://images.unsplash.com/photo-1469041797191-50ace28483c3?auto=format&fit=crop&w=500&q=80',
  },
};

/* ------------------------------------------------------------------ */
/* Mock Chat Messages */
/* ------------------------------------------------------------------ */

const mockMessages = [
  {
    id: 1,
    user: 'Sarah Chen',
    userId: 'sarah-chen',
    avatar: 'SC',
    message: 'So excited for this event! Anyone else going from downtown?',
    timestamp: '2:30 PM',
    isCurrentUser: false,
  },
  {
    id: 2,
    user: 'Mike Johnson',
    userId: 'mike-johnson',
    avatar: 'MJ',
    message: 'I’m driving from downtown if anyone needs a ride.',
    timestamp: '2:32 PM',
    isCurrentUser: false,
  },
  {
    id: 3,
    user: 'You',
    userId: 'current-user',
    avatar: 'YU',
    message: 'That would be awesome!',
    timestamp: '2:35 PM',
    isCurrentUser: true,
  },
];

/* ------------------------------------------------------------------ */
/* Page */
/* ------------------------------------------------------------------ */

export default function EventChatPage({ params }: { params: { eventId: string } }) {
  const router = useRouter();
  const event = eventDetails[params.eventId];

  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');

  if (!event) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-xl font-semibold mb-4">Event not found</h2>
        <Button onClick={() => router.push('/events')}>Back to Events</Button>
      </div>
    );
  }

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    setMessages(prev => [
      ...prev,
      {
        id: prev.length + 1,
        user: 'You',
        userId: 'current-user',
        avatar: 'YU',
        message: newMessage,
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
        isCurrentUser: true,
      },
    ]);

    setNewMessage('');
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-white p-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push('/events')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-3 flex-1">
            <img src={event.image} alt={event.name} className="w-10 h-10 rounded-lg object-cover" />
            <div>
              <h1 className="font-semibold">{event.name}</h1>
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {event.date} at {event.time}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {event.location}
                </span>
              </div>
            </div>
          </div>

          <Badge variant="outline" className="text-green-600 border-green-600">
            Event Chat
          </Badge>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 max-w-4xl mx-auto">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.isCurrentUser ? 'flex-row-reverse' : ''}`}
            >
              <Avatar className="w-8 h-8">
                <AvatarFallback className="text-xs">{msg.avatar}</AvatarFallback>
              </Avatar>

              <div className={`max-w-md ${msg.isCurrentUser ? 'text-right' : ''}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{msg.user}</span>
                  <span className="text-xs text-muted-foreground">{msg.timestamp}</span>
                </div>

                <div
                  className={`p-3 rounded-lg text-sm ${
                    msg.isCurrentUser
                      ? 'bg-blue-500  text-primary dark:text-white ml-auto'
                      : 'bg-gray-100'
                  }`}
                >
                  {msg.message}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t bg-white p-4">
        <div className="flex gap-2 max-w-4xl mx-auto">
          <Input
            placeholder="Type your message..."
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSendMessage();
            }}
          />
          <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
