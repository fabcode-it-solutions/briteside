'use client';

import React from 'react';

interface RedirectOverlayProps {
  visible: boolean;
}

const RedirectOverlay: React.FC<RedirectOverlayProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-y-0 right-0 left-0 md:left-20 lg:left-64 z-40 backdrop-blur-lg bg-black/50 flex items-center justify-center overflow-hidden h-full">
      <div className="flex flex-col items-center gap-6">
        <div className="flex gap-3">
          <div
            className="w-5 h-5 rounded-full bg-primary animate-bounce"
            style={{ animationDelay: '0ms', animationDuration: '600ms' }}
          />
          <div
            className="w-5 h-5 rounded-full bg-primary animate-bounce"
            style={{ animationDelay: '150ms', animationDuration: '600ms' }}
          />
          <div
            className="w-5 h-5 rounded-full bg-primary animate-bounce"
            style={{ animationDelay: '300ms', animationDuration: '600ms' }}
          />
        </div>
      </div>
    </div>
  );
};

export default RedirectOverlay;
