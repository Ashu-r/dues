import { Text, View } from '@/components/Themed';
import { Transaction } from '@/utils/data/dues';
import { formatTransactionDate } from '@/utils/formatDate';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import React from 'react';
import BalanceDisplay from './BalanceDisplay';
import ListItem from './ListItem';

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
  const title = (
    <View className="flex-row items-center">
      <Text className="mr-2">
        {due.payer === currentUserId ? 'You' : otherUserName}
      </Text>
      <FontAwesome5
        name="long-arrow-alt-right"
        size={18}
        color="black"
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
        <BalanceDisplay
          amount={due.amount}
          label=""
          isPositive={due.payer !== currentUserId}
          size="small"
        />
      }
      onPress={onPress}
    />
  );
};

export default DueItem;
