import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { CATEGORIES, CategoryId } from '@/constants/Categories';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable } from 'react-native';
import { TextPrimary, TextSecondary } from '../Typography';

interface CategoryStepProps {
  selectedCategory: CategoryId;
  onCategorySelect: (category: CategoryId) => void;
}

export default function CategoryStep({
  selectedCategory,
  onCategorySelect,
}: CategoryStepProps) {
  const colors = useThemeColors();

  const handleSelect = (cat: CategoryId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCategorySelect(cat);
  };

  return (
    <View className="p-4">
      <TextSecondary className="mb-6 text-center text-lg">
        Select a category
      </TextSecondary>

      <View className="flex-row flex-wrap justify-center gap-3">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => handleSelect(cat.id)}
              className="w-[30%] items-center rounded-2xl py-4"
              style={{
                backgroundColor: isSelected
                  ? colors.textLink + '20'
                  : colors.cardBackground,
                borderWidth: 2,
                borderColor: isSelected
                  ? colors.textLink
                  : colors.listItemBorder,
              }}
            >
              <TextPrimary className="text-3xl">{cat.icon}</TextPrimary>
              <TextPrimary
                className="mt-2 text-sm font-medium"
                style={{
                  color: isSelected ? colors.textLink : colors.textMuted,
                }}
              >
                {cat.label}
              </TextPrimary>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
