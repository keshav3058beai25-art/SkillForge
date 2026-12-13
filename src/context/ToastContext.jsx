import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import '../components/ui/Toast.css';

const ToastContext = createContext(null);

/**
 * Custom hook to trigger toast notifications.
 * Returns a safe no-op fallback if used outside ToastProvider (e.g. isolated unit tests).
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toasts: [],
      showToast: () => {},
      removeToast: () => {},
    };
  }
  return ctx;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 3500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const value = useMemo(
    () => ({ toasts, showToast, removeToast }),
    [toasts, showToast, removeToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          className="sf-toast-container"
          role="region"
          aria-label="Notifications"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`sf-toast sf-toast-${toast.type}`}
              role="status"
            >
              <span className="sf-toast-icon" aria-hidden="true">
                {toast.type === 'error'
                  ? '⚠️'
                  : toast.type === 'info'
                  ? 'ℹ️'
                  : '✅'}
              </span>
              <span className="sf-toast-msg">{toast.message}</span>
              <button
                type="button"
                className="sf-toast-close"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export default ToastContext;
