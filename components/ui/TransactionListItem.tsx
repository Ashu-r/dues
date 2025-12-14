import { Text, View } from '@/components/Themed';
import { Transaction } from '@/utils/data/dues';
import { CURRENT_USER_ID } from '@/utils/data/user';
import { formatTransactionDate } from '@/utils/formatDate';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { router } from 'expo-router';
import React from 'react';
import { Pressable } from 'react-native';
import BalanceDisplay from './BalanceDisplay';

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
  const { id, amount, description, createdAt, payer, receiver } = transaction;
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

  // Color & Icon Logic
  const iconName = isPayerMe ? 'arrow-up' : 'arrow-down';
  const iconColor = isPayerMe ? '#ef4444' : '#22c55e'; // Red-500 : Green-500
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
        <Text
          className="mb-1 text-sm font-semibold text-gray-900 dark:text-gray-100"
          numberOfLines={1}
        >
          {mainTitle}
        </Text>
        <View className="flex-row flex-wrap items-center">
          <View className="mr-2 rounded bg-gray-100 px-1.5 py-0.5 dark:bg-gray-800">
            <Text className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
              {badgeText}
            </Text>
          </View>
          <Text className="mr-1 text-xs text-gray-500 dark:text-gray-400">
            {counterpartyText}
          </Text>
          <Text className="text-[10px] text-gray-400">• {dateTime}</Text>
        </View>
      </View>

      {/* Right Balance */}
      <BalanceDisplay amount={amount} isPositive={!isPayerMe} size="medium" />
    </Pressable>
  );
};

export default TransactionListItem;
