import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import React, { useEffect, useRef } from 'react';
import { TextInput } from 'react-native';
import { TextMuted, TextSecondary } from '../Typography';

interface DescriptionStepProps {
  description: string;
  onDescriptionChange: (text: string) => void;
  isActive?: boolean;
}

export default function DescriptionStep({
  description,
  onDescriptionChange,
  isActive,
}: DescriptionStepProps) {
  const colors = useThemeColors();
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (isActive) {
      // Small delay to ensure the accordion animation completes
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [isActive]);

  return (
    <View className="p-4">
      <TextSecondary className="mb-6 text-center text-lg">
        Add a note (optional)
      </TextSecondary>

      <View
        className="rounded-2xl p-4"
        style={{
          backgroundColor: colors.cardBackground,
          borderWidth: 1,
          borderColor: colors.listItemBorder,
        }}
      >
        <TextMuted className="mb-2 text-sm">Description</TextMuted>
        <TextInput
          ref={inputRef}
          className="min-h-[100px] text-base"
          style={{
            color: colors.textPrimary,
            textAlignVertical: 'top',
          }}
          placeholder="What was this for?"
          placeholderTextColor={colors.textMuted}
          value={description}
          onChangeText={onDescriptionChange}
          multiline
        />
      </View>
    </View>
  );
}
