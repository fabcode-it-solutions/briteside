import Image from 'next/image';
import React from 'react';

interface StoryTrayProps {
  user: { id: string; username: string; image?: string };
  hasUnviewed: boolean;
  onClick: () => void;
}

export default function StoryTray({ user, hasUnviewed, onClick }: StoryTrayProps) {
  const avatar = user?.image || '';
  const name = user?.username || 'User';
  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-center group"
      title={`View ${name}'s story`}
    >
      <div
        className={`w-[72px] h-[72px] rounded-full p-[3px] ${
          hasUnviewed ? 'bg-gradient-to-tr from-primary to-secondary' : 'bg-gray-600'
        } group-hover:scale-110 transition-transform`}
      >
        <div className="w-full h-full rounded-full bg-card flex items-center justify-center overflow-hidden">
          {avatar ? (
            <Image src={avatar} alt={name} className="w-full h-full object-cover rounded-full" />
          ) : (
            <span className="text-gray-400 text-xl">{name.charAt(0)}</span>
          )}
        </div>
      </div>
      <span className="text-xs  text-primary dark:text-white mt-1 font-medium">{name}</span>
    </button>
  );
}
