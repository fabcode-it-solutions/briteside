import React from 'react';
import { Camera } from 'lucide-react';

interface AddStoryButtonProps {
  onClick: () => void;
}

export default function AddStoryButton({ onClick }: AddStoryButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center group"
      title="Add a new story"
    >
      <div className="relative w-[74px] border-2 border-border h-[74px] rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
        <div className="absolute inset-[3px] rounded-full bg-card/20  border border-border/40 flex items-center justify-center">
          <Camera className="text-card-foreground w-7 h-7 group-hover:scale-110 transition-transform" />
        </div>
      </div>
      <span className="text-xs text-gray-700 mt-2 font-medium group-hover:text-primary">
        Add Story
      </span>
    </button>
  );
}
