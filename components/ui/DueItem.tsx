import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { Transaction } from '@/utils/data/dues';
import { formatTransactionDate } from '@/utils/formatDate';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import React from 'react';
import { Pressable } from 'react-native';
import BalanceDisplay from './BalanceDisplay';
import ListItem from './ListItem';

interface DueItemProps {
  due: Transaction;
  currentUserId: number;
  otherUserName: string;
  onPress?: () => void;
  onLongPress?: () => void; // kept for backward compatibility
  onDelete?: () => void; // new explicit delete handler
}

const DueItem = ({
  due,
  currentUserId,
  otherUserName,
  onPress,
  onLongPress,
  onDelete,
}: DueItemProps) => {
  const colors = useThemeColors();
  const title = (
    <View className="flex-row items-center">
      <Text className="mr-2">
        {due.payer === currentUserId ? 'You' : otherUserName}
      </Text>
      <FontAwesome5
        name="long-arrow-alt-right"
        size={18}
        color={colors.text}
        className="mx-2"
      />
      <Text className="ml-2">
        {due.receiver === currentUserId ? 'You' : otherUserName}
      </Text>
    </View>
  );

  const subtitle = `${due.description || '-'}\n${formatTransactionDate(due.createdAt)}`;

  return (
    <ListItem
      title={title}
      subtitle={subtitle}
      rightElement={
        <View className="flex-row items-center">
          <BalanceDisplay
            amount={due.amount}
            label=""
            isPositive={due.payer !== currentUserId}
            size="small"
          />

          {/* Visible delete button so users don't need to know about long-press */}
          {onDelete && (
            <Pressable
              onPress={onDelete}
              hitSlop={8}
              className="ml-3"
              accessibilityLabel="Delete transaction"
            >
              <AntDesign name="delete" size={18} color="#9CA3AF" />
            </Pressable>
          )}
        </View>
      }
      onPress={onPress}
      onLongPress={onLongPress} // still forwarded
    />
  );
};

export default DueItem;
