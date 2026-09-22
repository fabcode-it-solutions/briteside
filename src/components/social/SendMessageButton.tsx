// 'use client';

// import React, { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { MessageCircle, MessageSquare } from 'lucide-react';
// import { useSocialConversations } from '@/hooks/useSocialChat';
// import { Button } from '../ui/Button';

// interface SendMessageButtonProps {
//   userId: string;
// }

// export const SendMessageButton: React.FC<SendMessageButtonProps> = ({ userId }) => {
//   const router = useRouter();
//   const { startConversation } = useSocialConversations();
//   const [loading, setLoading] = useState(false);

//   const handleClick = async () => {
//     if (loading) return;
//     setLoading(true);
//     try {
//       const conv = await startConversation(userId);
//      // router.push(`/social/chatbox?conversationId=${conv.id}`);
//       router.push(`/messages?conversationId=${conv.id}`);
//     } catch (err) {
//       console.error('Failed to start conversation', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Button
//     variant="outline"
//       onClick={handleClick}
//       disabled={loading}
//       // className="flex items-center space-x-2 px-4 py-2 border  rounded-lg hover:bg-accent transition-colors disabled:opacity-50"
//       className="flex items-center gap-2"
//       title="Send message"
//     >
//       {/* <MessageCircle className="w-4 h-4" /> */}
//       <MessageSquare className="h-4 w-4" />
//       <span>{loading ? 'Starting…' : 'Send Message'}</span>
//     </Button>
//   );
// };

// export default SendMessageButton;

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare } from 'lucide-react';
import { useSocialConversations } from '@/hooks/useSocialChat';
import { Button } from '../ui/Button';

interface SendMessageButtonProps {
  userId: string;
}

export const SendMessageButton: React.FC<SendMessageButtonProps> = ({ userId }) => {
  const router = useRouter();
  const { startConversation } = useSocialConversations();
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const conv = await startConversation(userId);
      router.push(`/messages?conversationId=${conv.id}&tab=general`);
    } catch (err) {
      console.error('Failed to start conversation', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleClick}
      disabled={loading}
      className="flex items-center gap-2"
      title="Send message"
    >
      <MessageSquare className="h-4 w-4" />
      <span>{loading ? 'Starting…' : 'Send Message'}</span>
    </Button>
  );
};

export default SendMessageButton;
