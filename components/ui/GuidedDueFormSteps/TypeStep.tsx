import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { User } from '@/utils/data/user';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable } from 'react-native';
import { TextPrimary, TextSecondary } from '../Typography';
import UserAvatar from '../UserAvatar';

type TransactionType = 'paid' | 'received';

interface TypeStepProps {
  type: TransactionType;
  otherUser: User | null;
  onTypeSelect: (type: TransactionType) => void;
}

export default function TypeStep({
  type,
  otherUser,
  onTypeSelect,
}: TypeStepProps) {
  const colors = useThemeColors();

  const handleSelect = (selectedType: TransactionType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onTypeSelect(selectedType);
  };

  return (
    <View className="p-4">
      <TextSecondary className="mb-6 text-center text-lg">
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
      <View className="mb-8 items-center">
        <UserAvatar name={otherUser?.name} size={80} />
      </View>

      <View className="flex-row gap-4">
        <Pressable
          className="flex-1 items-center justify-center rounded-2xl py-6"
          style={{
            backgroundColor:
              type === 'paid'
                ? colors.balanceNegative
                : colors.listItemBackground,
            borderWidth: 2,
            borderColor:
              type === 'paid' ? colors.balanceNegative : colors.listItemBorder,
          }}
          onPress={() => handleSelect('paid')}
        >
          <TextPrimary className="text-3xl">💸</TextPrimary>
          <TextPrimary
            className="mt-2 text-lg font-semibold"
            style={{
              color: type === 'paid' ? '#fff' : colors.textPrimary,
            }}
          >
            Paid to
          </TextPrimary>
        </Pressable>

        <Pressable
          className="flex-1 items-center justify-center rounded-2xl py-6"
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
          onPress={() => handleSelect('received')}
        >
          <TextPrimary className="text-3xl">💰</TextPrimary>
          <TextPrimary
            className="mt-2 text-lg font-semibold"
            style={{
              color: type === 'received' ? '#fff' : colors.textPrimary,
            }}
          >
            Received from
          </TextPrimary>
        </Pressable>
      </View>
    </View>
  );
}
