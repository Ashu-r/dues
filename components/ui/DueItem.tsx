import { Transaction } from '@/utils/data/dues';
import { formatTransactionDate } from '@/utils/formatDate';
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
  const title = `${due.payer === currentUserId ? 'You' : otherUserName} → ${due.receiver === currentUserId ? 'You' : otherUserName}`;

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
