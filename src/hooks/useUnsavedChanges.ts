// hooks/useUnsavedChanges.ts
import { useEffect, useRef, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';

interface UseUnsavedChangesOptions {
  hasUnsavedChanges: boolean;
  onBeforeLeave?: () => Promise<boolean>;
  enabled?: boolean;
}

export const useUnsavedChanges = ({
  hasUnsavedChanges,
  onBeforeLeave,
  enabled = true,
}: UseUnsavedChangesOptions) => {
  const router = useRouter();
  const isNavigatingRef = useRef(false);
  const [showDialog, setShowDialog] = useState(false);
  const pendingNavigationRef = useRef<(() => void) | null>(null);

  // Block browser navigation (refresh, close tab)
  useEffect(() => {
    if (!enabled || !hasUnsavedChanges) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges && !isNavigatingRef.current) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges, enabled]);

  // Block browser back/forward buttons
  useEffect(() => {
    if (!enabled || !hasUnsavedChanges || isNavigatingRef.current) return;

    // Push a dummy state to history when component mounts with unsaved changes
    window.history.pushState({ modal: true }, '', window.location.href);

    const handlePopState = (e: PopStateEvent) => {
      if (hasUnsavedChanges && !isNavigatingRef.current) {
        // Prevent going back by pushing state again
        window.history.pushState({ modal: true }, '', window.location.href);

        // Show our custom dialog
        setShowDialog(true);

        // Store the back navigation intent
        pendingNavigationRef.current = () => {
          router.back();
        };
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [hasUnsavedChanges, enabled, router]);

  const allowNavigation = useCallback(() => {
    isNavigatingRef.current = true;
  }, []);

  const blockNavigation = useCallback(() => {
    isNavigatingRef.current = false;
  }, []);

  const handleNavigation = useCallback(
    async (callback: () => void) => {
      if (!hasUnsavedChanges || isNavigatingRef.current) {
        callback();
        return;
      }

      if (onBeforeLeave) {
        const shouldNavigate = await onBeforeLeave();
        if (shouldNavigate) {
          isNavigatingRef.current = true;
          callback();
        }
      } else {
        pendingNavigationRef.current = callback;
        setShowDialog(true);
      }
    },
    [hasUnsavedChanges, onBeforeLeave]
  );

  return {
    allowNavigation,
    blockNavigation,
    isNavigating: isNavigatingRef.current,
    showDialog,
    setShowDialog,
    handleNavigation,
    pendingNavigationRef,
  };
};
