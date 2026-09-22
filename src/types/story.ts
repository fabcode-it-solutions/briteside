// ─── Shared Types ─────────────────────────────────────────────────────────────

export type StoryStep = 'select' | 'crop' | 'edit' | 'share';
export type EditTool = 'none' | 'text' | 'stickers' | 'reactions' | 'filters' | 'adjust' | 'draw';

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  color: string;
  fontFamily: string;
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  textAlign: 'left' | 'center' | 'right';
  bgColor: string | null;
}

export interface StickerOverlay {
  id: string;
  emoji: string;
  name: string;
  x: number;
  y: number;
  size: number;
  data?: Record<string, string>;
}

export interface StoryState {
  file: File | null;
  mediaSrc: string | null;
  mediaType: 'image' | 'video' | null;
  textOverlays: TextOverlay[];
  stickerOverlays: StickerOverlay[];
  selectedFilter: number;
  brightness: number;
  contrastVal: number;
  saturation: number;
  warmth: number;
  caption: string;
  visibility: 'public' | 'followers';
  hideViewCount: boolean;
  disableComments: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const FONT_OPTIONS = [
  { label: 'Sans Serif', value: 'sans-serif' },
  { label: 'Serif', value: 'Georgia, serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Times New Roman', value: "'Times New Roman', serif" },
  { label: 'Palatino', value: "'Palatino Linotype', serif" },
  { label: 'Garamond', value: 'Garamond, serif' },
  { label: 'Monospace', value: "'Courier New', monospace" },
  { label: 'Lucida Console', value: "'Lucida Console', monospace" },
  { label: 'Impact', value: 'Impact, sans-serif' },
  { label: 'Comic Sans', value: "'Comic Sans MS', cursive" },
  { label: 'Cursive', value: "'Brush Script MT', cursive" },
  { label: 'Trebuchet', value: "'Trebuchet MS', sans-serif" },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Tahoma', value: 'Tahoma, sans-serif' },
  { label: 'Century Gothic', value: "'Century Gothic', sans-serif" },
  { label: 'Copperplate', value: 'Copperplate, serif' },
  { label: 'Futura', value: 'Futura, sans-serif' },
  { label: 'Gill Sans', value: "'Gill Sans', sans-serif" },
  { label: 'Rockwell', value: 'Rockwell, serif' },
];

export const FILTER_OPTIONS = [
  { name: 'Normal', filter: '' },
  { name: 'Clarendon', filter: 'brightness(1.1) contrast(1.2) saturate(1.35)' },
  { name: 'Gingham', filter: 'brightness(1.05) hue-rotate(-10deg)' },
  { name: 'Moon', filter: 'grayscale(1) contrast(1.1) brightness(1.1)' },
  { name: 'Lark', filter: 'contrast(0.9) brightness(1.15) saturate(1.2)' },
  { name: 'Reyes', filter: 'sepia(0.22) brightness(1.1) contrast(0.85) saturate(0.75)' },
  { name: 'Juno', filter: 'contrast(1.15) saturate(1.8) brightness(1.05)' },
  { name: 'Aden', filter: 'hue-rotate(-20deg) contrast(0.9) saturate(0.85) brightness(1.2)' },
  { name: 'Ludwig', filter: 'saturate(1.5) brightness(1.05) contrast(1.05)' },
];

export const STICKER_LIST = [
  { emoji: '📊', name: 'Poll' },
  { emoji: '❓', name: 'Question' },
  { emoji: '🔢', name: 'Countdown' },
  { emoji: '📝', name: 'Quiz' },
  { emoji: '🎚️', name: 'Slider' },
  { emoji: '🔗', name: 'Link' },
  { emoji: '📍', name: 'Location' },
  { emoji: '🕐', name: 'Time' },
  { emoji: '📅', name: 'Date' },
  { emoji: '🌡️', name: 'Weather' },
  { emoji: '#️⃣', name: 'Hashtag' },
];

export const REACTION_EMOJI_CATEGORIES = [
  {
    label: 'Smileys',
    emojis: [
      '😀',
      '😃',
      '😄',
      '😁',
      '😆',
      '😅',
      '🤣',
      '😂',
      '🙂',
      '😉',
      '😊',
      '😇',
      '🥰',
      '😍',
      '🤩',
      '😘',
      '😋',
      '😛',
      '😜',
      '🤪',
      '😝',
      '🤑',
      '🤗',
      '🤔',
      '😐',
      '😑',
      '😶',
      '😏',
      '😒',
      '🙄',
      '😬',
    ],
  },
  {
    label: 'Gestures',
    emojis: [
      '👋',
      '🤚',
      '🖐️',
      '✋',
      '👌',
      '✌️',
      '🤞',
      '👍',
      '👎',
      '✊',
      '👊',
      '👏',
      '🙌',
      '🙏',
      '💅',
      '💪',
    ],
  },
  {
    label: 'Hearts',
    emojis: [
      '❤️',
      '🧡',
      '💛',
      '💚',
      '💙',
      '💜',
      '🖤',
      '🤍',
      '💔',
      '❤️‍🔥',
      '💕',
      '💞',
      '💓',
      '💗',
      '💖',
      '💘',
      '💝',
      '💯',
      '💢',
      '💥',
      '💫',
      '💦',
    ],
  },
  {
    label: 'Animals',
    emojis: [
      '🐶',
      '🐱',
      '🐭',
      '🐰',
      '🦊',
      '🐻',
      '🐼',
      '🐨',
      '🐯',
      '🦁',
      '🐮',
      '🐷',
      '🐸',
      '🐵',
      '🦆',
      '🦉',
      '🦇',
      '🐺',
      '🦄',
      '🐝',
      '🦋',
      '🐢',
      '🐍',
      '🐙',
    ],
  },
  {
    label: 'Food',
    emojis: [
      '🍕',
      '🍔',
      '🍟',
      '🌭',
      '🍿',
      '🍳',
      '🥞',
      '🍞',
      '🥐',
      '🧀',
      '🌮',
      '🌯',
      '🍝',
      '🍜',
      '🍣',
      '🍰',
      '🎂',
      '🧁',
      '🍩',
      '🍪',
      '☕',
      '🍵',
      '🍺',
      '🍷',
      '🥂',
    ],
  },
  {
    label: 'Symbols',
    emojis: [
      '✅',
      '❌',
      '❓',
      '❗',
      '💡',
      '🔥',
      '✨',
      '⭐',
      '💯',
      '🎯',
      '🏆',
      '🥇',
      '🎉',
      '🎊',
      '🎁',
      '🔔',
      '💬',
      '♠️',
      '♥️',
      '♦️',
      '🔴',
      '🟠',
      '🟡',
      '🟢',
      '🔵',
      '🟣',
    ],
  },
];

// ─── Default sticker data factory ─────────────────────────────────────────────

export const getDefaultStickerData = (name: string): Record<string, string> => {
  switch (name) {
    case 'Poll':
      return { question: 'Ask a question...', option1: 'Yes', option2: 'No', optionCount: '2' };
    case 'Question':
      return { prompt: 'Ask me anything' };
    case 'Countdown':
      return {
        title: 'Event Name',
        date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        time: '12:00',
      };
    case 'Quiz':
      return {
        question: 'Quiz time!',
        option1: 'A',
        option2: 'B',
        option3: 'C',
        option4: 'D',
        optionCount: '4',
        correct: 'A',
      };
    case 'Slider':
      return { question: 'How much?', emoji: '❤️' };
    case 'Location':
      return { place: 'New York, NY' };
    case 'Hashtag':
      return { tag: '#trending' };
    case 'Time':
      return { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    case 'Date':
      return { date: new Date().toLocaleDateString() };
    case 'Weather':
      return { temp: '72°F', condition: 'Sunny' };
    case 'Link':
      return { url: 'https://', label: 'Tap to visit' };
    default:
      return {};
  }
};

// ─── Filter style builder ─────────────────────────────────────────────────────

export const buildFilterStyle = (
  selectedFilter: number,
  brightness: number,
  contrastVal: number,
  saturation: number,
  warmth: number
): string => {
  const warmthHue =
    warmth > 0
      ? `hue-rotate(-${warmth}deg)`
      : warmth < 0
        ? `hue-rotate(${Math.abs(warmth)}deg)`
        : '';
  return [
    `brightness(${brightness}%)`,
    `contrast(${contrastVal}%)`,
    `saturate(${saturation}%)`,
    FILTER_OPTIONS[selectedFilter].filter,
    warmthHue,
  ]
    .filter(Boolean)
    .join(' ');
};
