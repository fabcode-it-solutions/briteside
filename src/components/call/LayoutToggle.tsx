'use client';

import { memo, useCallback } from 'react';
import { LayoutListIcon } from 'lucide-react';

type Layout = 'grid' | 'speaker';

interface Props {
  layout: Layout;
  setLayout: (l: Layout) => void;
}

function LayoutToggleComponent({ layout, setLayout }: Props) {
  // stable reference → no re-render due to new function instance
  const handleToggle = useCallback(() => {
    setLayout(layout === 'grid' ? 'speaker' : 'grid');
  }, [layout, setLayout]);

  return (
    <button
      type="button"
      aria-label={`Toggle layout, current ${layout} view`}
      onClick={handleToggle}
      className={`p-2 rounded-md hover:bg-muted/50 transition ${
        layout === 'grid' ? 'bg-muted/60' : ''
      }`}
    >
      <LayoutListIcon className="w-5 h-5" />
    </button>
  );
}

// 🔥 React.memo → re-renders only when `layout` actually changes
export default memo(LayoutToggleComponent);
