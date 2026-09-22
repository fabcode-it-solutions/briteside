'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { useState, useRef } from 'react';
import { ReportModal } from './ReportModal';
import { ReportType } from '@/types/reports';
import { EyeOff, Flag } from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useToast } from '@/contexts/ToastContext';

interface ReportMenuProps {
  type: ReportType;
  targetUserId?: string;
  postId?: string;
  groupId?: string;
  eventId?: string;
  onPostHidden?: (postId: string) => void;
  isHiddenContext?: boolean;
}

export function ReportMenu({
  type,
  targetUserId,
  postId,
  groupId,
  eventId,
  onPostHidden,
  isHiddenContext = false,
}: ReportMenuProps) {
  const [openReport, setOpenReport] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const { hidePost } = useSocialApi();
  const { error: showErrorToast, success: showSuccessToast } = useToast();
  const hiddenHideBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleHide = async (e?: Event | React.SyntheticEvent) => {
    e?.preventDefault();
    if (!postId) return;
    setIsHiding(true);

    try {
      await hidePost(postId);
      showSuccessToast(
        isHiddenContext ? 'Post unhidden' : 'Post hidden',
        isHiddenContext ? 'Post restored to your feed.' : 'Post hidden from your feed.'
      );
      if (onPostHidden) {
        onPostHidden(postId);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      showErrorToast('Hide failed', message);
      console.error('Error hiding post:', err);
    } finally {
      setIsHiding(false);
    }
  };

  return (
    <>
      {/* Hidden button (can be triggered programmatically) */}
      <button
        ref={hiddenHideBtnRef}
        onClick={handleHide}
        className="sr-only"
        aria-hidden
        type="button"
        aria-label={isHiddenContext ? 'Unhide post' : 'Hide post'}
        title={isHiddenContext ? 'Unhide post' : 'Hide post'}
      >
        {isHiddenContext ? 'Unhide' : 'Hide'}
      </button>

      {/* Three dot dropdown */}
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            aria-label="More options"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted/50 transition-colors p-2"
          >
            <span className="text-xl leading-none">⋮</span>
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            align="end"
            className="z-50 min-w-[160px] rounded-xl bg-card p-1 shadow-lg border border-border"
          >
            <DropdownMenu.Item
              disabled={isHiding}
              onSelect={e => {
                e.preventDefault();
                if (!isHiding) {
                  hiddenHideBtnRef.current?.click();
                }
              }}
              className={`rounded-lg px-3 py-2 text-sm outline-none flex items-center
    ${
      isHiding
        ? 'opacity-50 cursor-not-allowed'
        : 'cursor-pointer hover:bg-muted/50 focus:bg-muted/50'
    }
  `}
            >
              {isHiding ? (
                <>
                  <span className="h-4 w-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Hiding...
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 mr-2" />
                  {isHiddenContext ? 'Unhide' : 'Hide'}
                </>
              )}
            </DropdownMenu.Item>

            <DropdownMenu.Item
              onSelect={e => {
                e.preventDefault(); // IMPORTANT
                setOpenReport(true);
              }}
              className="cursor-pointer rounded-lg px-3 py-2 text-sm text-destructive outline-none hover:bg-muted/50 focus:bg-muted/50 flex items-center"
            >
              <Flag className="h-4 w-4 mr-2" />
              Report
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Report Modal */}
      <ReportModal
        open={openReport}
        onOpenChange={setOpenReport}
        type={type}
        targetUserId={targetUserId}
        postId={postId}
        groupId={groupId}
        eventId={eventId}
      />
    </>
  );
}
