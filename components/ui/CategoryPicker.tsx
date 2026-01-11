import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { CATEGORIES, CategoryId } from '@/constants/Categories';
import React from 'react';
import { Pressable, ScrollView } from 'react-native';
import { TextMuted, TextPrimary } from './Typography';

interface CategoryPickerProps {
  selectedCategory: string;
  onSelect: (categoryId: CategoryId) => void;
  exclude?: CategoryId[];
}

export default function CategoryPicker({
  selectedCategory,
  onSelect,
  exclude = [],
}: CategoryPickerProps) {
  const colors = useThemeColors();

  const filteredCategories = CATEGORIES.filter((c) => !exclude.includes(c.id));

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4, gap: 8 }}
      >
        {filteredCategories.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <Pressable
              key={category.id}
              onPress={() => onSelect(category.id)}
              className="flex-row items-center rounded-full border px-3 py-2"
              style={{
                backgroundColor: isSelected
                  ? colors.textLink + '15' // Light background for selected
                  : colors.cardBackground,
                borderColor: isSelected
                  ? colors.textLink
                  : colors.listItemBorder,
              }}
            >
              <TextPrimary className="mr-1.5 text-base">
                {category.icon}
              </TextPrimary>
              <View>
                {isSelected ? (
                  <TextPrimary
                    className="text-sm font-medium"
                    style={{ color: colors.textLink }}
                  >
                    {category.label}
                  </TextPrimary>
                ) : (
                  <TextMuted className="text-sm font-medium">
                    {category.label}
                  </TextMuted>
                )}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
