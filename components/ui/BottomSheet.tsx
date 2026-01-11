import { View } from '@/components/Themed';
import { TextPrimary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { useEffect } from 'react';
import { Modal, Pressable, TouchableOpacity } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export interface BottomSheetAction {
  label: string;
  onPress: () => void;
  variant?: 'default' | 'destructive';
  icon?: React.ReactNode;
}

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  actions: BottomSheetAction[];
}

export function BottomSheet({
  visible,
  onClose,
  title,
  actions,
}: BottomSheetProps) {
  const colors = useThemeColors();
  const translateY = useSharedValue(500);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 250 });
      translateY.value = withTiming(0, { duration: 250 });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(500, { duration: 200 });
    }
  }, [visible, opacity, translateY]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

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
        className="flex-1 justify-end"
        style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      >
        <Animated.View style={backdropStyle} className="absolute inset-0" />

        <Animated.View style={sheetStyle}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View
              className="rounded-t-3xl pb-6 pt-2"
              style={{
                backgroundColor: colors.background,
                borderTopWidth: 1,
                borderTopColor: colors.cardBorder,
              }}
            >
              {/* Header */}
              {title && (
                <View
                  className="mb-3 items-center border-b px-4 pb-3"
                  style={{ borderColor: colors.cardBorder }}
                >
                  <TextPrimary className="text-lg font-semibold">
                    {title}
                  </TextPrimary>
                </View>
              )}

              {/* Actions */}
              <View className="px-4">
                {actions.map((action, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => {
                      action.onPress();
                      onClose();
                    }}
                    className="flex-row items-center rounded-xl px-4 py-4"
                    style={{
                      backgroundColor: colors.cardBackground,
                      marginBottom: index < actions.length - 1 ? 8 : 0,
                    }}
                  >
                    {action.icon && <View className="mr-3">{action.icon}</View>}
                    <TextPrimary
                      className="flex-1 text-base font-medium"
                      style={{
                        color:
                          action.variant === 'destructive'
                            ? colors.balanceNegative
                            : colors.text,
                      }}
                    >
                      {action.label}
                    </TextPrimary>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
