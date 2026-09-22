// import React from 'react';

// function loading() {
//   return (
//     <div
//       className="inline-block h-8 w-8 animate-[spinner-grow_0.75s_linear_infinite] rounded-full bg-current align-[-0.125em] text-surface opacity-0 motion-reduce:animate-[spinner-grow_1.5s_linear_infinite] dark:text-white"
//       role="status"
//     >
//       <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
//         Loading...
//       </span>
//     </div>
//   );
// }

// export default loading;

'use client';

import React from 'react';

interface RedirectOverlayProps {
  visible: boolean;
}

const RedirectOverlay: React.FC<RedirectOverlayProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-y-0 right-0 left-0 md:left-20 lg:left-64 z-999 backdrop-blur-lg bg-black/50 flex items-center justify-center overflow-hidden">
      <div className="flex flex-col items-center gap-6">
        <div className="flex gap-3">
          <div
            className="w-5 h-5 rounded-full bg-primary animate-bounce"
            style={{ animationDelay: '0ms', animationDuration: '600ms' }}
          />
          <div
            className="w-5 h-5 rounded-full bg-primary animate-bounce"
            style={{ animationDelay: '150ms', animationDuration: '600ms' }}
          />
          <div
            className="w-5 h-5 rounded-full bg-primary animate-bounce"
            style={{ animationDelay: '300ms', animationDuration: '600ms' }}
          />
        </div>
      </div>
    </div>
  );
};

export default RedirectOverlay;
