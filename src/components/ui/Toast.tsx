import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from './Button';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

/** 等 store 动作完成，失败时就近弹出错误提示；返回是否成功 */
export function useReportFailure() {
  const { showToast } = useToast();
  return useCallback(
    async (action: Promise<unknown>, message: string) => {
      try {
        await action;
        return true;
      } catch (error) {
        console.error(error);
        showToast(message, 'error');
        return false;
      }
    },
    [showToast],
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  const showToast = useCallback((message: string, type: ToastType = 'info', duration = 2000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none font-sans text-sm text-joy-fg antialiased">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-lg bg-joy-surface text-joy-fg shadow-md min-w-[200px] max-w-sm"
            )}
            role="alert"
          >
            {toast.type === 'success' && <CheckCircle className="w-4 h-4 shrink-0 text-joy-ok" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0 text-joy-err" />}
            <span className="text-sm font-medium">{toast.message}</span>
            <button 
              onClick={() => removeToast(toast.id)}
              className="ml-auto p-0.5 rounded-sm text-joy-muted hover:bg-joy-hover hover:text-joy-fg focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
