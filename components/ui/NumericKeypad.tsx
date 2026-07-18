import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import * as Haptics from 'expo-haptics';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { TextPrimary } from './Typography';

interface NumericKeypadProps {
  onDigitPress: (digit: string) => void;
  onBackspace: () => void;
  onDecimalPress: () => void;
}

interface KeyButtonProps {
  label: string;
  onPress: () => void;
  isBackspace?: boolean;
}

function KeyButton({ label, onPress, isBackspace }: KeyButtonProps) {
  const colors = useThemeColors();
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const handlePressIn = useCallback(() => {
    opacity.value = withTiming(0.5, { duration: 50 });
  }, [opacity]);

  const handlePressOut = useCallback(() => {
    opacity.value = withTiming(1, { duration: 100 });
  }, [opacity]);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }, [onPress]);

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.keyWrapper}
    >
      <Animated.View
        style={[
          styles.key,
          {
            backgroundColor: isBackspace
              ? colors.listItemBorder
              : colors.cardBackground,
          },
          animatedStyle,
        ]}
      >
        <TextPrimary
          className="text-2xl font-medium"
          style={{ color: colors.textPrimary }}
        >
          {label}
        </TextPrimary>
      </Animated.View>
    </Pressable>
  );
}

export default function NumericKeypad({
  onDigitPress,
  onBackspace,
  onDecimalPress,
}: NumericKeypadProps) {
  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', '⌫'],
  ];

  const handleKeyPress = useCallback(
    (key: string) => {
      if (key === '⌫') {
        onBackspace();
      } else if (key === '.') {
        onDecimalPress();
      } else {
        onDigitPress(key);
      }
    },
    [onDigitPress, onBackspace, onDecimalPress],
  );

  return (
    <View className="px-4 py-2">
      {keys.map((row, rowIndex) => (
        <View key={rowIndex} className="flex-row justify-center">
          {row.map((key) => (
            <KeyButton
              key={key}
              label={key}
              onPress={() => handleKeyPress(key)}
              isBackspace={key === '⌫'}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  keyWrapper: {
    flex: 1,
    aspectRatio: 1.5,
    maxWidth: 100,
    padding: 4,
  },
  key: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
});
