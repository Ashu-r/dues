import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { getCategory } from '@/constants/Categories';
import { Transaction } from '@/utils/data/dues';
import { CURRENT_USER_ID } from '@/utils/data/user';
import { formatTransactionDate } from '@/utils/formatDate';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { router } from 'expo-router';
import React from 'react';
import { Pressable } from 'react-native';
import BalanceDisplay from './BalanceDisplay';
import { TextMuted, TextPrimary, TextSecondary } from './Typography';

interface TransactionListItemProps {
  transaction: Transaction;
  payerName?: string;
  receiverName?: string;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({
  transaction,
  payerName: propPayerName,
  receiverName: propReceiverName,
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

  // Title: Use description if available, otherwise generic "Payment"
  // This ensures the Title role is consistent (The "What")
  const hasDesc = !!description && description !== '-';
  const mainTitle = hasDesc ? description : 'Payment';

  // Subtitle info: Always show who it's to/from (The "Who")
  const counterpartyText = isPayerMe
    ? `To ${displayReceiverName}`
    : `From ${displayPayerName}`;

  // Color & Icon Logic - use theme colors
  const iconName = isPayerMe ? 'arrow-up' : 'arrow-down';
  const iconColor = isPayerMe ? colors.balanceNegative : colors.balancePositive;
  const iconBgClass = isPayerMe
    ? 'bg-red-50 dark:bg-red-900/30'
    : 'bg-green-50 dark:bg-green-900/30';

  const badgeText = isPayerMe ? 'SENT' : 'RECEIVED';

  return (
    <Pressable
      onPress={() => router.push(`/add?type=due&editId=${id}`)}
      className="mx-3 my-1.5 flex-row items-center rounded-lg border border-gray-100 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      android_ripple={{ color: 'rgba(0,0,0,0.05)' }}
    >
      {/* Left Icon Circle */}
      <View className={`mr-3`}>
        <View
          className={`h-10 w-10 items-center justify-center rounded-full ${iconBgClass}`}
        >
          <FontAwesome5 name={iconName} size={16} color={iconColor} />
        </View>
      </View>

      {/* Middle Content */}
      <View className="flex-1">
        <TextPrimary className="mb-1 text-sm font-semibold" numberOfLines={1}>
          {mainTitle}
        </TextPrimary>
        <View className="flex-row flex-wrap items-center">
          <View className="mr-2 rounded bg-gray-100 px-1.5 py-0.5 dark:bg-gray-800">
            <TextSecondary className="text-[10px] font-medium">
              {badgeText}
            </TextSecondary>
          </View>
          <TextSecondary className="mr-1 text-xs">
            {counterpartyText}
          </TextSecondary>
          {category && (
            <TextSecondary className="mr-1 text-xs">
              • {getCategory(category).icon}
            </TextSecondary>
          )}
          <TextMuted className="text-[10px]">• {dateTime}</TextMuted>
        </View>
      </View>

      {/* Right Balance */}
      <BalanceDisplay amount={amount} isPositive={!isPayerMe} size="medium" />
    </Pressable>
  );
};

export default TransactionListItem;
