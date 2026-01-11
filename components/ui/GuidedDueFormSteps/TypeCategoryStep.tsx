import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { CATEGORIES, CategoryId } from '@/constants/Categories';
import { User } from '@/utils/data/user';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable } from 'react-native';
import { H2, TextPrimary, TextSecondary } from '../Typography';
import UserAvatar from '../UserAvatar';

type TransactionType = 'paid' | 'received';

interface TypeCategoryStepProps {
  type: TransactionType;
  otherUser: User | null;
  selectedCategory: CategoryId;
  onTypeSelect: (type: TransactionType) => void;
  onCategorySelect: (category: CategoryId) => void;
}

export default function TypeCategoryStep({
  type,
  otherUser,
  selectedCategory,
  onTypeSelect,
  onCategorySelect,
}: TypeCategoryStepProps) {
  const colors = useThemeColors();

  const handleTypeSelect = (selectedType: TransactionType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onTypeSelect(selectedType);
  };

  const handleCategorySelect = (cat: CategoryId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCategorySelect(cat);
  };

  return (
    <View className="p-4">
      {/* User info */}
      <TextSecondary className="mb-4 text-center text-lg">
        {otherUser ? (
          <>
            Transaction with{' '}
            <TextPrimary className="font-semibold">
              {otherUser.name}
            </TextPrimary>
          </>
        ) : (
          'Select transaction type'
        )}
      </TextSecondary>

      {/* User avatar */}
      <View className="mb-6 items-center">
        <UserAvatar name={otherUser?.name} size={64} />
      </View>

      {/* Transaction Type Selection */}
      <H2 className="mb-3 text-center">Type</H2>
      <View className="mb-6 flex-row gap-3">
        <Pressable
          className="flex-1 items-center justify-center rounded-2xl py-4"
          style={{
            backgroundColor:
              type === 'paid'
                ? colors.balanceNegative
                : colors.listItemBackground,
            borderWidth: 2,
            borderColor:
              type === 'paid' ? colors.balanceNegative : colors.listItemBorder,
          }}
          onPress={() => handleTypeSelect('paid')}
        >
          <TextPrimary className="text-2xl">💸</TextPrimary>
          <TextPrimary
            className="mt-1 font-semibold"
            style={{
              color: type === 'paid' ? '#fff' : colors.textPrimary,
            }}
          >
            Paid to
          </TextPrimary>
        </Pressable>

        <Pressable
          className="flex-1 items-center justify-center rounded-2xl py-4"
          style={{
            backgroundColor:
              type === 'received'
                ? colors.balancePositive
                : colors.listItemBackground,
            borderWidth: 2,
            borderColor:
              type === 'received'
                ? colors.balancePositive
                : colors.listItemBorder,
          }}
          onPress={() => handleTypeSelect('received')}
        >
          <TextPrimary className="text-2xl">💰</TextPrimary>
          <TextPrimary
            className="mt-1 font-semibold"
            style={{
              color: type === 'received' ? '#fff' : colors.textPrimary,
            }}
          >
            Received from
          </TextPrimary>
        </Pressable>
      </View>

      {/* Category Selection */}
      <H2 className="mb-3 text-center">Category</H2>
      <View className="flex-row flex-wrap justify-between">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => handleCategorySelect(cat.id)}
              className="mb-3 w-[31%] items-center rounded-xl py-3"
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
              <TextPrimary className="text-2xl">{cat.icon}</TextPrimary>
              <TextPrimary
                className="mt-1 text-xs font-medium"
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
