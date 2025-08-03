import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { Transaction } from '@/utils/data/dues';
import React from 'react';
import BalanceDisplay from './BalanceDisplay';

interface DueItemProps {
  due: Transaction;
  currentUserId: number;
  otherUserName: string;
  onPress?: () => void;
}

const DueItem = ({
  due,
  currentUserId,
  otherUserName,
  onPress,
}: DueItemProps) => {
  const colors = useThemeColors();

  return (
    <View
      className="bg-transparent py-3"
      style={{ borderBottomWidth: 1, borderBottomColor: colors.dueItemBorder }}
    >
      <View className="flex-row items-start justify-between bg-transparent">
        <View className="flex-1 bg-transparent">
          <Text className="font-medium" style={{ color: colors.listItemText }}>
            {due.payer === currentUserId ? 'You' : otherUserName} →{' '}
            {due.receiver === currentUserId ? 'You' : otherUserName}
          </Text>
          <Text
            className="mt-1 text-sm"
            style={{ color: colors.dueItemDescription }}
          >
            {due.description || 'No description'}
          </Text>
          <Text className="mt-1 text-xs" style={{ color: colors.dueItemDate }}>
            {new Date(due.createdAt).toLocaleDateString()}
          </Text>
        </View>
        <View className="items-end bg-transparent">
          <BalanceDisplay
            amount={due.amount}
            label=""
            isPositive={due.payer !== currentUserId}
            size="small"
          />
          {/* <Text
            className="text-xs"
            style={{
              color: due.settled ? colors.statusSettled : colors.statusPending,
            }}
          >
            {due.settled ? 'Settled' : 'Pending'}
          </Text> */}
        </View>
      </View>
    </View>
  );
};

export default DueItem;
