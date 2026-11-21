import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

import { AppText } from './app-text';

type ToastType = 'success' | 'error' | 'info';

type Toast = {
  id: string;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

/**
 * Hook to access toast notification functions.
 *
 * @example
 * const toast = useToast();
 * toast.showSuccess('Request created successfully');
 * toast.showError('Failed to save request');
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

type ToastProviderProps = {
  children: ReactNode;
};

/**
 * Toast provider component. Wrap your app root with this provider.
 *
 * @example
 * <ToastProvider>
 *   <App />
 * </ToastProvider>
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType) => {
    const id = Date.now().toString();
    const newToast: Toast = { id, message, type };

    setToasts((prev) => [...prev, newToast]);

    // Auto-dismiss after 3 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const showSuccess = useCallback((message: string) => showToast(message, 'success'), [showToast]);
  const showError = useCallback((message: string) => showToast(message, 'error'), [showToast]);
  const showInfo = useCallback((message: string) => showToast(message, 'info'), [showToast]);

  const value: ToastContextType = {
    showSuccess,
    showError,
    showInfo,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} />
    </ToastContext.Provider>
  );
}

type ToastContainerProps = {
  toasts: Toast[];
};

function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <View style={styles.container} pointerEvents="none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </View>
  );
}

type ToastItemProps = {
  toast: Toast;
};

function ToastItem({ toast }: ToastItemProps) {
  const backgroundColor = getBackgroundColor(toast.type);
  const icon = getIcon(toast.type);

  return (
    <Animated.View style={[styles.toast, { backgroundColor }]}>
      <AppText style={styles.icon}>{icon}</AppText>
      <AppText style={styles.message}>{toast.message}</AppText>
    </Animated.View>
  );
}

function getBackgroundColor(type: ToastType): string {
  switch (type) {
    case 'success':
      return colors.success;
    case 'error':
      return colors.error;
    case 'info':
      return colors.navy;
  }
}

function getIcon(type: ToastType): string {
  switch (type) {
    case 'success':
      return '✓';
    case 'error':
      return '✕';
    case 'info':
      return 'ⓘ';
  }
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: spacing.base,
    right: spacing.base,
    alignItems: 'center',
    gap: spacing.sm,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radii.md,
    minWidth: 200,
    maxWidth: '90%',
    ...shadows.lg,
  },
  icon: {
    fontSize: 16,
    lineHeight: 20,
    color: colors.textInverse,
    fontWeight: 'bold',
  },
  message: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textInverse,
    fontWeight: '600',
  },
});
