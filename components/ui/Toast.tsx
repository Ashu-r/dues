import { Text } from '@/components/Themed';
import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { Pressable } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ToastType = 'success' | 'error' | 'info';

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

interface ToastProps {
  message: string;
  type: ToastType;
  onHide: () => void;
}

const Toast = ({ message, type, onHide }: ToastProps) => {
  const insets = useSafeAreaInsets();

  const bgColors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(400)}
      exiting={FadeOutUp.duration(400)}
      className={`absolute left-4 right-4 z-50 rounded-lg p-4 shadow-lg ${bgColors[type]}`}
      style={{ bottom: insets.bottom + 20 }}
    >
      <Pressable onPress={onHide}>
        <Text className="text-center font-medium text-white">{message}</Text>
      </Pressable>
    </Animated.View>
  );
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', duration = 3000) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      setToast({ message, type });

      timeoutRef.current = setTimeout(() => {
        setToast(null);
      }, duration);
    },
    [],
  );

  const hideToast = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setToast(null);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      {toast && (
        <Toast message={toast.message} type={toast.type} onHide={hideToast} />
      )}
    </ToastContext.Provider>
  );
};
