/**
 * FloatingReaction
 *
 * Shared component for both GoLivePage and LiveViewer.
 * Renders an emoji that floats upward with a random drift direction and
 * a pop-in scale effect on spawn — matches Instagram Live style.
 *
 * Usage:
 *   import FloatingReaction, { FloatingEmoji } from "@/components/live/FloatingReaction";
 *
 *   {floatingEmojis.map(e => (
 *     <FloatingReaction key={e.id} emoji={e.emoji} x={e.x} drift={e.drift} />
 *   ))}
 */

export interface FloatingEmoji {
  id: number;
  emoji: string;
  x: number;
  /** Drift direction: -1 = left, 0 = straight, 1 = right */
  drift: -1 | 0 | 1;
}

interface Props {
  emoji: string;
  x: number;
  drift: -1 | 0 | 1;
}

const ANIMATION_CLASS: Record<-1 | 0 | 1, string> = {
  '-1': 'animate-float-up-left',
  '0': 'animate-float-up',
  '1': 'animate-float-up-right',
};

const FloatingReaction = ({ emoji, x, drift }: Props) => (
  <span
    className={`
      absolute bottom-24 text-3xl pointer-events-none select-none
      animate-pop-in
      ${ANIMATION_CLASS[drift]}
    `}
    style={{ left: `${x}%` }}
    aria-hidden="true"
  >
    {emoji}
  </span>
);

export default FloatingReaction;
