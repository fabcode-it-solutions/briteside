import MessagesWithEventChat from '@/components/messages/Messages';
import Messages from '@/components/messages/Messages';
import React, { Suspense } from 'react';

const page = () => {
  return (
    <div className="mb-12 sm:mb-0">
      <Suspense>
        <MessagesWithEventChat />
      </Suspense>
    </div>
  );
};

export default page;
