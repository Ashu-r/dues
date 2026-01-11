import { View } from '@/components/Themed';
import Button from '@/components/ui/Button';
import { TextPrimary, TextSecondary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { useEffect } from 'react';
import { Modal, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface ConfirmationDialogProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive';
}

export function ConfirmationDialog({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
}: ConfirmationDialogProps) {
  const colors = useThemeColors();
  const scale = useSharedValue(0.9);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withTiming(1, { duration: 200 });
    } else {
      opacity.value = withTiming(0, { duration: 150 });
      scale.value = withTiming(0.9, { duration: 150 });
    }
  }, [visible, opacity, scale]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const dialogStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        onPress={onClose}
        className="flex-1 items-center justify-center p-6"
        style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      >
        <Animated.View
          style={[backdropStyle, { position: 'absolute', inset: 0 }]}
        />

        <Animated.View style={dialogStyle}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View
              className="w-80 rounded-2xl p-6"
              style={{
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
            >
              {/* Title */}
              <TextPrimary className="mb-3 text-center text-xl font-bold">
                {title}
              </TextPrimary>

              {/* Message */}
              <TextSecondary className="mb-6 text-center text-base">
                {message}
              </TextSecondary>

              {/* Actions */}
              <View className="flex-row space-x-3">
                <View className="flex-1">
                  <Button
                    title={cancelText}
                    variant="secondary"
                    fullWidth
                    onPress={onClose}
                  />
                </View>
                <View className="flex-1">
                  <Button
                    title={confirmText}
                    variant={variant === 'destructive' ? 'danger' : 'primary'}
                    fullWidth
                    onPress={handleConfirm}
                  />
                </View>
              </View>
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
