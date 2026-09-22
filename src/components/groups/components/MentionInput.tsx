// @/components/MentionInput.tsx
import { forwardRef } from 'react';
import { Textarea } from '@/components/ui/TextArea';

interface MentionInputProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'onChange'
> {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export const MentionInput = forwardRef<HTMLTextAreaElement, MentionInputProps>(
  ({ value, onChange, onKeyDown, ...props }, ref) => {
    return (
      <Textarea
        ref={ref}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        {...props}
      />
    );
  }
);

MentionInput.displayName = 'MentionInput';
