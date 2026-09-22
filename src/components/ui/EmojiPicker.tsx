'use client';

import * as React from 'react';
import * as Popover from '@radix-ui/react-popover';
import { EmojiPicker, useSkinTone, type Emoji, type SkinTone } from 'frimousse';
import { Smile, Search } from 'lucide-react';

interface Props {
  onEmojiSelect: (emoji: string) => void;
}

export function MyEmojiPicker({ onEmojiSelect }: Props) {
  // 1. Manage skin tone state (persistence is optional, but Frimousse provides the hook)
  const [skinTone, setSkinTone] = React.useState<SkinTone>('none');
  const [open, setOpen] = React.useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          title="Open emoji picker"
          aria-label="Open emoji picker"
          className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg disabled:opacity-50"
        >
          <Smile className="size-5 text-muted-foreground" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content sideOffset={8} className="z-50 animate-in fade-in zoom-in-95 duration-100">
          {/* 2. Pass skinTone to the Root */}
          <EmojiPicker.Root
            skinTone={skinTone}
            onEmojiSelect={(e: Emoji) => {
              onEmojiSelect(e.emoji);
              // Keep popover open after selecting an emoji so users can pick multiple
              setOpen(true);
            }}
            className="isolate flex h-[420px] w-72 flex-col overflow-hidden rounded-lg border border-input bg-card text-card-foreground shadow-xl"
          >
            {/* Search Section */}
            <div className="relative mx-2 mt-2">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <EmojiPicker.Search
                placeholder="Search..."
                className="w-full appearance-none rounded-md bg-muted pl-8 pr-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>

            <EmojiPicker.Viewport className="relative flex-1 outline-none mt-1">
              <EmojiPicker.Loading className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                Loading…
              </EmojiPicker.Loading>

              <EmojiPicker.List
                className="select-none pb-1.5"
                components={{
                  CategoryHeader: ({ category, ...props }) => (
                    <div
                      {...props}
                      className="sticky top-0 z-20 bg-card/90 backdrop-blur-sm px-3 pt-3 pb-1.5 font-bold text-muted-foreground text-[10px] uppercase tracking-widest"
                    >
                      {category.label}
                    </div>
                  ),
                  Emoji: ({ emoji, ...props }) => (
                    <button
                      {...props}
                      className="flex size-8 items-center justify-center rounded-md text-lg transition-colors hover:bg-muted data-[active]:bg-primary data-[active]:text-primary-foreground"
                    >
                      {emoji.emoji}
                    </button>
                  ),
                }}
              />
            </EmojiPicker.Viewport>

            {/* 3. Skin Tone Selector Footer */}
            <div className="flex items-center justify-between border-t border-input p-2">
              <span className="text-[10px] font-medium text-muted-foreground uppercase ml-1">
                Skin Tone
              </span>
              <div className="flex gap-1">
                {/* We use a custom skin tone selector map */}
                {(['none', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'] as const).map(
                  tone => (
                    <SkinToneButton
                      key={tone}
                      tone={tone}
                      active={skinTone === tone}
                      onClick={() => setSkinTone(tone)}
                    />
                  )
                )}
              </div>
            </div>
          </EmojiPicker.Root>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

// Simple Helper for the Skin Tone dots
function SkinToneButton({
  tone,
  active,
  onClick,
}: {
  tone: SkinTone;
  active: boolean;
  onClick: () => void;
}) {
  const colors: Record<SkinTone, string> = {
    none: 'bg-[#FFCC22]',
    light: 'bg-[#F7D7C4]',
    'medium-light': 'bg-[#D8B094]',
    medium: 'bg-[#BB9167]',
    'medium-dark': 'bg-[#8E562E]',
    dark: 'bg-[#613D30]',
  };

  return (
    <button
      onClick={onClick}
      className={`size-4 rounded-full border-2 transition-transform hover:scale-125 ${
        active ? 'border-primary scale-110' : 'border-transparent'
      } ${colors[tone]}`}
      title={`Set skin tone to ${tone}`}
    />
  );
}
