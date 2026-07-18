import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import React from 'react';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { TextMuted, TextPrimary } from './Typography';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepLabels?: string[];
  showLabels?: boolean;
}

export default function StepIndicator({
  currentStep,
  totalSteps,
  stepLabels,
  showLabels = false,
}: StepIndicatorProps) {
  const colors = useThemeColors();
  const progress = currentStep / totalSteps;

  const animatedProgressStyle = useAnimatedStyle(() => {
    return {
      width: withSpring(`${progress * 100}%`, {
        damping: 15,
        stiffness: 100,
      }),
    };
  }, [progress]);

  return (
    <View className="mb-4">
      {/* Step counter */}
      <View className="mb-2 flex-row items-center justify-between">
        <TextPrimary className="text-sm font-semibold">
          Step {currentStep} of {totalSteps}
        </TextPrimary>
        {showLabels && stepLabels && stepLabels[currentStep - 1] && (
          <TextMuted className="text-sm">
            {stepLabels[currentStep - 1]}
          </TextMuted>
        )}
      </View>

      {/* Progress bar */}
      <View
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: colors.listItemBorder }}
      >
        <Animated.View
          className="h-full rounded-full"
          style={[{ backgroundColor: colors.textLink }, animatedProgressStyle]}
        />
      </View>
    </View>
  );
}
