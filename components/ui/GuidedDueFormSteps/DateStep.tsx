import { useCurrency } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { CATEGORIES, CategoryId } from '@/constants/Categories';
import { User } from '@/utils/data/user';
import { Ionicons } from '@expo/vector-icons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useMemo } from 'react';
import { Pressable } from 'react-native';
import { TextMuted, TextPrimary, TextSecondary } from '../Typography';
import UserAvatar from '../UserAvatar';

type TransactionType = 'paid' | 'received';

interface DateStepProps {
  date: Date;
  amount: string;
  type: TransactionType;
  category: CategoryId;
  description: string;
  otherUser: User | null;
  onDateChange: (date: Date) => void;
}

export default function DateStep({
  date,
  amount,
  type,
  category,
  description,
  otherUser,
  onDateChange,
}: DateStepProps) {
  const colors = useThemeColors();
  const { currency } = useCurrency();

  const formattedAmount = useMemo(() => {
    if (amount === '0') return '0';
    const parts = amount.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }, [amount]);

  const openTimePicker = useCallback(
    (selectedDate: Date) => {
      DateTimePickerAndroid.open({
        value: selectedDate,
        mode: 'time',
        is24Hour: false,
        onChange: (event, time) => {
          if (event.type === 'set' && time) {
            const finalDateTime = new Date(selectedDate);
            finalDateTime.setHours(time.getHours(), time.getMinutes());
            onDateChange(finalDateTime);
          }
        },
      });
    },
    [onDateChange],
  );

  const openDatePicker = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    DateTimePickerAndroid.open({
      value: date,
      mode: 'date',
      onChange: (event, selectedDate) => {
        if (event.type === 'set' && selectedDate) {
          openTimePicker(selectedDate);
        }
      },
    });
  }, [date, openTimePicker]);

  return (
    <View className="p-4">
      <TextSecondary className="mb-6 text-center text-lg">
        When was this?
      </TextSecondary>

      {/* Summary card */}
      <View
        className="mb-6 rounded-2xl p-4"
        style={{
          backgroundColor: colors.cardBackground,
          borderWidth: 1,
          borderColor: colors.listItemBorder,
        }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <UserAvatar name={otherUser?.name} size={40} />
            <View className="ml-3">
              <TextPrimary className="font-semibold">
                {otherUser?.name || 'User'}
              </TextPrimary>
              <TextMuted className="text-sm">
                {type === 'paid' ? 'Paid to' : 'Received from'}
              </TextMuted>
            </View>
          </View>
          <View className="items-end">
            <TextPrimary
              className="text-xl font-bold"
              style={{
                color:
                  type === 'paid'
                    ? colors.balanceNegative
                    : colors.balancePositive,
              }}
            >
              {type === 'paid' ? '-' : '+'}
              {currency.symbol}
              {formattedAmount}
            </TextPrimary>
            <TextMuted className="text-sm">
              {CATEGORIES.find((c) => c.id === category)?.icon}{' '}
              {CATEGORIES.find((c) => c.id === category)?.label}
            </TextMuted>
          </View>
        </View>
        {description && (
          <View
            className="mt-3 border-t pt-3"
            style={{ borderColor: colors.listItemBorder }}
          >
            <TextMuted className="text-sm">{description}</TextMuted>
          </View>
        )}
      </View>

      <Pressable
        onPress={openDatePicker}
        className="flex-row items-center justify-between rounded-2xl p-4"
        style={{
          backgroundColor: colors.cardBackground,
          borderWidth: 1,
          borderColor: colors.listItemBorder,
        }}
      >
        <View className="flex-row items-center">
          <TextPrimary className="mr-3 text-2xl">📅</TextPrimary>
          <View>
            <TextPrimary className="font-semibold">
              {date.toLocaleDateString()}
            </TextPrimary>
            <TextMuted className="text-sm">
              {date.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </TextMuted>
          </View>
        </View>
        <View
          className="flex-row items-center gap-1 rounded-lg px-3 py-1.5"
          style={{ backgroundColor: colors.textLink + '15' }}
        >
          <Ionicons name="calendar-outline" size={14} color={colors.textLink} />
          <TextPrimary
            className="text-sm font-medium"
            style={{ color: colors.textLink }}
          >
            Change
          </TextPrimary>
        </View>
      </Pressable>
    </View>
  );
}
