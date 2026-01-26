import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { getCategory } from '@/constants/Categories';
import { Transaction } from '@/utils/data/dues';
import { CURRENT_USER_ID } from '@/utils/data/user';
import { formatTransactionDate } from '@/utils/formatDate';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import BalanceDisplay from './BalanceDisplay';
import { TextMuted, TextPrimary, TextSecondary } from './Typography';

interface TransactionListItemProps {
  transaction: Transaction;
  payerName?: string;
  receiverName?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({
  transaction,
  payerName: propPayerName,
  receiverName: propReceiverName,
  onPress,
  style,
}) => {
  const colors = useThemeColors();
  const { id, amount, description, createdAt, payer, receiver, category } =
    transaction;
  const dateTime = createdAt ? formatTransactionDate(createdAt) : '';

  const displayPayerName =
    payer === CURRENT_USER_ID
      ? 'You'
      : propPayerName ||
        (typeof payer === 'number' ? `User ${payer}` : 'Unknown');

  const displayReceiverName =
    receiver === CURRENT_USER_ID
      ? 'You'
      : propReceiverName ||
        (typeof receiver === 'number' ? `User ${receiver}` : 'Unknown');

  const isPayerMe = payer === CURRENT_USER_ID;

  // Title: "What" (Description)
  const hasDesc = !!description && description !== '-';
  const mainTitle = hasDesc ? description : 'Payment';

  // Subtitle: "Who" + Date
  const counterpartyText = isPayerMe
    ? `To ${displayReceiverName}`
    : `From ${displayPayerName}`;

  // Icon Logic
  const categoryItem = category
    ? getCategory(category)
    : getCategory('general');
  const iconBgClass = isPayerMe
    ? 'bg-red-50 dark:bg-red-900/20'
    : 'bg-green-50 dark:bg-green-900/20';

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/add?type=due&editId=${id}`);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      className="mx-3 my-1.5 flex-row items-center rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      android_ripple={{ color: 'rgba(0,0,0,0.05)' }}
      style={style}
    >
      {/* Category Icon */}
      <View
        className={`mr-3 h-12 w-12 items-center justify-center rounded-full ${iconBgClass}`}
      >
        <TextPrimary className="text-xl">{categoryItem.icon}</TextPrimary>
      </View>

      {/* Middle Content */}
      <View className="flex-1 justify-center space-y-0.5">
        <TextPrimary className="text-base font-semibold" numberOfLines={1}>
          {mainTitle}
        </TextPrimary>
        <View className="flex-row items-center">
          <TextSecondary className="text-xs" numberOfLines={1}>
            {counterpartyText}
          </TextSecondary>
          <TextMuted className="mx-1 text-[10px]">•</TextMuted>
          <TextMuted className="text-xs">{dateTime}</TextMuted>
        </View>
      </View>

      {/* Right Content */}
      <View className="items-end space-y-1">
        <View className="flex-row items-center">
          <BalanceDisplay
            amount={amount}
            isPositive={!isPayerMe}
            size="medium"
          />
          <View className="ml-2">
            <AntDesign name="right" size={14} color={colors.textMuted} />
          </View>
        </View>
      </View>
    </Pressable>
  );
};

export default TransactionListItem;
