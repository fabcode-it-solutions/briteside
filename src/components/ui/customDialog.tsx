/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-empty-object-type */
'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
}

const DialogContext = React.createContext<DialogContextValue | null>(null);

function useDialogContext() {
  const ctx = React.useContext(DialogContext);
  if (!ctx) throw new Error('Dialog compound components must be used within <Dialog>');
  return ctx;
}

// ─── Focus Trap ───────────────────────────────────────────────────────────────

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    el => !el.closest('[aria-hidden="true"]')
  );
}

function useFocusTrap(ref: React.RefObject<HTMLElement | null>, active: boolean) {
  // Save element that was focused before dialog opened
  const previouslyFocused = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!active) return;

    previouslyFocused.current = document.activeElement as HTMLElement;

    // Auto-focus first focusable element inside the dialog
    const frame = requestAnimationFrame(() => {
      if (!ref.current) return;
      const focusable = getFocusableElements(ref.current);
      if (focusable.length) focusable[0].focus();
    });

    return () => {
      cancelAnimationFrame(frame);
      previouslyFocused.current?.focus();
    };
  }, [active, ref]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== 'Tab' || !ref.current) return;
      const focusable = getFocusableElements(ref.current);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [ref]
  );

  return { handleKeyDown };
}

// ─── Scroll Lock ──────────────────────────────────────────────────────────────

function useScrollLock(active: boolean) {
  React.useEffect(() => {
    if (!active) return;
    const scrollY = window.scrollY;
    const original = document.body.style.cssText;
    document.body.style.cssText = `
      overflow: hidden;
      position: fixed;
      top: -${scrollY}px;
      left: 0;
      right: 0;
      width: 100%;
    `;
    return () => {
      document.body.style.cssText = original;
      window.scrollTo(0, scrollY);
    };
  }, [active]);
}

// ─── Animation State ──────────────────────────────────────────────────────────

type AnimState = 'closed' | 'opening' | 'open' | 'closing';

function useAnimatedMount(open: boolean, duration = 200) {
  const [mounted, setMounted] = React.useState(open);
  const [animState, setAnimState] = React.useState<AnimState>(open ? 'open' : 'closed');

  React.useEffect(() => {
    if (open) {
      setMounted(true);
      // Next tick so CSS transition fires
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimState('open'));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setAnimState('closing');
      const t = setTimeout(() => {
        setAnimState('closed');
        setMounted(false);
      }, duration);
      return () => clearTimeout(t);
    }
  }, [open, duration]);

  return { mounted, animState };
}

// ─── Portal ───────────────────────────────────────────────────────────────────

function Portal({ children }: { children: React.ReactNode }) {
  const [container] = React.useState(() => {
    if (typeof document === 'undefined') return null;
    const el = document.createElement('div');
    el.setAttribute('data-dialog-portal', '');
    return el;
  });

  React.useEffect(() => {
    if (!container) return;
    document.body.appendChild(container);
    return () => {
      document.body.removeChild(container);
    };
  }, [container]);

  if (!container) return null;

  // Dynamic import to avoid SSR issues
  const { createPortal } = require('react-dom');
  return createPortal(children, container);
}

// ─── ID Generator ─────────────────────────────────────────────────────────────

let dialogIdCounter = 0;
function useDialogId() {
  const [id] = React.useState(() => {
    dialogIdCounter += 1;
    return `dialog-${dialogIdCounter}`;
  });
  return id;
}

// ─── Root ─────────────────────────────────────────────────────────────────────

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

function Dialog({ open, onOpenChange, children }: DialogProps) {
  const id = useDialogId();

  return (
    <DialogContext.Provider
      value={{
        open,
        onOpenChange,
        titleId: `${id}-title`,
        descriptionId: `${id}-desc`,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

// ─── Trigger ──────────────────────────────────────────────────────────────────

interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

function DialogTrigger({ children, asChild, onClick, ...props }: DialogTriggerProps) {
  const { onOpenChange } = useDialogContext();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    onOpenChange(true);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(
      children as React.ReactElement<{ onClick?: React.MouseEventHandler }>,
      {
        onClick: (e: React.MouseEvent) => {
          (children as React.ReactElement<{ onClick?: React.MouseEventHandler }>).props.onClick?.(
            e
          );
          onOpenChange(true);
        },
      }
    );
  }

  return (
    <button type="button" onClick={handleClick} {...props}>
      {children}
    </button>
  );
}

// ─── Close ────────────────────────────────────────────────────────────────────

interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

function DialogClose({ children, asChild, onClick, ...props }: DialogCloseProps) {
  const { onOpenChange } = useDialogContext();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    onOpenChange(false);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(
      children as React.ReactElement<{ onClick?: React.MouseEventHandler }>,
      {
        onClick: (e: React.MouseEvent) => {
          (children as React.ReactElement<{ onClick?: React.MouseEventHandler }>).props.onClick?.(
            e
          );
          onOpenChange(false);
        },
      }
    );
  }

  return (
    <button type="button" onClick={handleClick} {...props}>
      {children}
    </button>
  );
}

// ─── Overlay ──────────────────────────────────────────────────────────────────

interface DialogOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  animState: AnimState;
}

function DialogOverlay({ className, animState, ...props }: DialogOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'fixed inset-0 z-50 bg-black/80 transition-opacity duration-200',
        animState === 'open' ? 'opacity-100' : 'opacity-0',
        className
      )}
      {...props}
    />
  );
}

// ─── Content ──────────────────────────────────────────────────────────────────

interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Whether clicking the overlay closes the dialog.
   * @default true
   */
  closeOnOverlayClick?: boolean;
  /**
   * Whether pressing Escape closes the dialog.
   * @default true
   */
  closeOnEscape?: boolean;
  /**
   * Show the built-in X close button.
   * @default true
   */
  showCloseButton?: boolean;
}

function DialogContent({
  className,
  children,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  ...props
}: DialogContentProps) {
  const { open, onOpenChange, titleId, descriptionId } = useDialogContext();
  const { mounted, animState } = useAnimatedMount(open);
  const contentRef = React.useRef<HTMLDivElement>(null);

  useScrollLock(mounted);
  const { handleKeyDown } = useFocusTrap(contentRef, animState === 'open');

  // Escape key
  React.useEffect(() => {
    if (!mounted || !closeOnEscape) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onOpenChange(false);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [mounted, closeOnEscape, onOpenChange]);

  if (!mounted) return null;

  return (
    <Portal>
      {/* Overlay */}
      <DialogOverlay
        animState={animState}
        onClick={closeOnOverlayClick ? () => onOpenChange(false) : undefined}
      />

      {/* Panel */}
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={cn(
          // Position
          'fixed left-1/2 top-1/2 z-50',
          '-translate-x-1/2',
          // Animate Y + opacity + scale together
          'transition-[opacity,transform] duration-200',
          animState === 'open'
            ? 'opacity-100 -translate-y-1/2 scale-100'
            : 'opacity-0 -translate-y-[48%] scale-95',
          // Base look (override via className)
          'w-full max-w-lg',
          'grid gap-4',
          'border bg-background p-6 shadow-lg',
          'sm:rounded-lg',
          className
        )}
        {...props}
      >
        {children}

        {showCloseButton && (
          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
    </Portal>
  );
}

// ─── Header / Footer / Title / Description ────────────────────────────────────

function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col space-y-1.5 text-center sm:text-left', className)}
      {...props}
    />
  );
}
DialogHeader.displayName = 'DialogHeader';

function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}
      {...props}
    />
  );
}
DialogFooter.displayName = 'DialogFooter';

interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

function DialogTitle({ className, ...props }: DialogTitleProps) {
  const { titleId } = useDialogContext();
  return (
    <h2
      id={titleId}
      className={cn('text-lg font-semibold leading-none tracking-tight', className)}
      {...props}
    />
  );
}
DialogTitle.displayName = 'DialogTitle';

interface DialogDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  const { descriptionId } = useDialogContext();
  return (
    <p id={descriptionId} className={cn('text-sm text-muted-foreground', className)} {...props} />
  );
}
DialogDescription.displayName = 'DialogDescription';

// ─── Exports ──────────────────────────────────────────────────────────────────

export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
