'use client';

import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { Toast as ToastType, useToast } from '@/contexts/ToastContext';

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: 'bg-background border-input text-primary',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-muted-foreground',
};

const iconColorMap = {
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-yellow-500',
  info: 'text-blue-500',
};

interface ToastItemProps {
  toast: ToastType;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast }) => {
  const { removeToast } = useToast();
  const Icon = iconMap[toast.type];
  return (
    <div
      className={`w-full max-w-md min-w-[280px] border rounded-lg text-mu shadow-sm p-3 ${
        colorMap[toast.type]
      } animate-in slide-in-from-right duration-300`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <Icon className={`h-6 w-6 ${iconColorMap[toast.type]}`} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-5 truncate">{toast.title}</p>
          {toast.message && (
            <p className="mt-1 text-sm text-muted-foreground leading-5">{toast.message}</p>
          )}
        </div>
        <div className="flex-shrink-0 self-start">
          <button
            onClick={() => removeToast(toast.id)}
            className="text-gray-500 hover:text-gray-700 p-1 rounded focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-gray-200"
            aria-label="Close notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
