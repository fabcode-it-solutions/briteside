import { useState, useRef, useEffect, useCallback } from 'react';
import { Textarea } from './TextArea';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';
import { EmojiPicker } from './EmojiPickerNew';
import { cn } from '@/lib/utils';

// Mock users for mention suggestions
const mockUsers = [
  {
    id: 1,
    name: 'Alex Johnson',
    username: 'alexj',
    avatar:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 2,
    name: 'Maya Patel',
    username: 'mayapatels',
    avatar:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 3,
    name: 'Carlos Rodriguez',
    username: 'carlosr',
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 4,
    name: 'Emma Chen',
    username: 'emmac',
    avatar:
      'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 5,
    name: 'Jake Thompson',
    username: 'jaket',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 6,
    name: 'Sofia Martinez',
    username: 'sofiam',
    avatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 7,
    name: 'David Kim',
    username: 'davidk',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 8,
    name: 'Sarah Wilson',
    username: 'sarahw',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
];

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
  maxLength?: number;
  showEmojiPicker?: boolean;
  emojiPickerSide?: 'top' | 'bottom' | 'left' | 'right';
  emojiPickerAlign?: 'start' | 'center' | 'end';
}

export function MentionInput({
  value,
  onChange,
  placeholder = 'Write something...',
  className,
  rows = 3,
  maxLength,
  showEmojiPicker = true,
  emojiPickerSide = 'top',
  emojiPickerAlign = 'end',
}: MentionInputProps) {
  const [showMentionPopup, setShowMentionPopup] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [mentionStartIndex, setMentionStartIndex] = useState(-1);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  const filteredUsers = mockUsers.filter(
    user =>
      user.name.toLowerCase().includes(mentionQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  const calculatePopupPosition = useCallback(() => {
    if (!textareaRef.current || mentionStartIndex === -1) return;

    const textarea = textareaRef.current;
    const textBeforeCursor = value.slice(0, mentionStartIndex);

    // Create a hidden element to measure text position
    const mirror = document.createElement('div');
    const style = window.getComputedStyle(textarea);

    mirror.style.cssText = `
      position: absolute;
      visibility: hidden;
      white-space: pre-wrap;
      word-wrap: break-word;
      width: ${textarea.clientWidth}px;
      font-family: ${style.fontFamily};
      font-size: ${style.fontSize};
      line-height: ${style.lineHeight};
      padding: ${style.padding};
    `;
    mirror.textContent = textBeforeCursor;

    document.body.appendChild(mirror);
    const mirrorHeight = mirror.offsetHeight;
    document.body.removeChild(mirror);

    const rect = textarea.getBoundingClientRect();
    const lineHeight = parseInt(style.lineHeight) || 20;

    setPopupPosition({
      top: Math.min(mirrorHeight, textarea.clientHeight - lineHeight),
      left: 0,
    });
  }, [value, mentionStartIndex]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newValue = e.target.value;
    if (maxLength) {
      newValue = newValue.slice(0, maxLength);
    }

    onChange(newValue);

    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = newValue.slice(0, cursorPosition);

    // Find the last @ symbol before cursor
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');

    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1);
      // Check if there's no space after @ (still typing mention)
      if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
        setShowMentionPopup(true);
        setMentionQuery(textAfterAt);
        setMentionStartIndex(lastAtIndex);
        setSelectedIndex(0);
        return;
      }
    }

    setShowMentionPopup(false);
    setMentionQuery('');
    setMentionStartIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showMentionPopup || filteredUsers.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < filteredUsers.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredUsers.length - 1));
        break;
      case 'Enter':
      case 'Tab':
        e.preventDefault();
        selectUser(filteredUsers[selectedIndex]);
        break;
      case 'Escape':
        e.preventDefault();
        setShowMentionPopup(false);
        break;
    }
  };

  const selectUser = (user: (typeof mockUsers)[0]) => {
    if (mentionStartIndex === -1) return;

    const beforeMention = value.slice(0, mentionStartIndex);
    const cursorPos = textareaRef.current?.selectionStart || value.length;
    const afterMention = value.slice(cursorPos);

    const newValue = `${beforeMention}@${user.username} ${afterMention}`;
    onChange(newValue);

    setShowMentionPopup(false);
    setMentionQuery('');
    setMentionStartIndex(-1);

    // Set cursor position after the inserted mention
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = mentionStartIndex + user.username.length + 2;
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
        textareaRef.current.focus();
      }
    }, 0);
  };

  const handleEmojiSelect = (emoji: string) => {
    const newValue = value + emoji;
    onChange(maxLength ? newValue.slice(0, maxLength) : newValue);
  };

  useEffect(() => {
    if (showMentionPopup) {
      calculatePopupPosition();
    }
  }, [showMentionPopup, calculatePopupPosition]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target as Node) &&
        textareaRef.current &&
        !textareaRef.current.contains(e.target as Node)
      ) {
        setShowMentionPopup(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        className={cn('resize-none', showEmojiPicker && 'pr-10', className)}
      />

      {showEmojiPicker && (
        <div className="absolute right-2 bottom-2">
          <EmojiPicker
            onEmojiSelect={handleEmojiSelect}
            side={emojiPickerSide}
            align={emojiPickerAlign}
          />
        </div>
      )}

      {showMentionPopup && filteredUsers.length > 0 && (
        <div
          ref={popupRef}
          className="absolute z-50 w-full max-h-48 overflow-y-auto bg-background border border-border rounded-md shadow-lg"
          style={{
            bottom: '100%',
            left: 0,
            marginBottom: '4px',
          }}
        >
          <div className="p-1">
            <p className="text-xs text-muted-foreground px-2 py-1">Tag someone</p>
            {filteredUsers.map((user, index) => (
              <button
                key={user.id}
                type="button"
                className={cn(
                  'w-full flex items-center gap-2 px-2 py-2 rounded-md text-left transition-colors',
                  index === selectedIndex ? 'bg-accent text-accent-foreground' : 'hover:bg-muted'
                )}
                onClick={() => selectUser(user)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{user.name}</span>
                  <span className="text-xs text-muted-foreground">@{user.username}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Helper to render text with highlighted mentions
export function renderTextWithMentions(text: string): React.ReactNode {
  const mentionRegex = /@(\w+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    // Add text before the mention
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    // Add the mention as a highlighted span
    const username = match[1];
    const mentionedUser = mockUsers.find(u => u.username.toLowerCase() === username.toLowerCase());

    parts.push(
      <span
        key={match.index}
        className=" text-primary dark:text-white font-medium cursor-pointer hover:underline"
        onClick={() => {
          // Could navigate to user profile
          console.log(`Clicked on @${username}`);
        }}
      >
        @{username}
      </span>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}
