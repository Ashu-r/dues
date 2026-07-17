import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { CATEGORIES } from '@/constants/Categories';
import Ionicons from '@expo/vector-icons/Ionicons';
import { styled } from 'nativewind';
import React from 'react';
import {
  FieldValues,
  UseControllerProps,
  useController,
} from 'react-hook-form';
import { Pressable, ScrollView } from 'react-native';

const StyledView = styled(View);
const StyledText = styled(Text);

interface CategoryPickerControllerProps<
  T extends FieldValues,
> extends UseControllerProps<T> {
  label?: string;
}

function CategoryPickerController<T extends FieldValues>({
  name,
  control,
  rules,
  defaultValue,
  label,
}: CategoryPickerControllerProps<T>): React.ReactElement {
  const colors = useThemeColors();
  const { field } = useController({
    name,
    control,
    rules,
    defaultValue: defaultValue as T[typeof name],
  });

  const selectedKey = field.value as string | undefined;

  const handlePress = (key: string) => {
    if (selectedKey === key) {
      field.onChange(undefined);
    } else {
      field.onChange(key);
    }
  };

  return (
    <StyledView className="mb-4">
      {label && (
        <StyledText className="mb-1 text-base font-bold">{label}</StyledText>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 8 }}
      >
        {CATEGORIES.map((category) => {
          const isSelected = selectedKey === category.key;

          return (
            <Pressable
              key={category.key}
              className="mr-2 flex-row items-center rounded-full border px-3 py-2"
              style={{
                backgroundColor: isSelected
                  ? category.color + '20'
                  : colors.listItemBackground,
                borderColor: isSelected
                  ? category.color
                  : colors.listItemBorder,
              }}
              onPress={() => handlePress(category.key)}
            >
              <Ionicons
                name={category.icon as never}
                size={16}
                color={isSelected ? category.color : colors.textMuted}
                style={{ marginRight: 6 }}
              />
              <StyledText
                className="text-sm font-medium"
                style={{
                  color: isSelected ? category.color : colors.textMuted,
                }}
              >
                {category.label}
              </StyledText>
            </Pressable>
          );
        })}
      </ScrollView>
    </StyledView>
  );
}

export default CategoryPickerController;
