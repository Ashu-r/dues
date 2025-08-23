import { Transaction } from '@/utils/data/dues';
import { CURRENT_USER_ID, getUser } from '@/utils/data/user';
import { formatTransactionDate } from '@/utils/formatDate';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import BalanceDisplay from './BalanceDisplay';
import ListItem from './ListItem';

interface TransactionListItemProps {
  transaction: Transaction;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({
  transaction,
}) => {
  const { amount, description, createdAt, payer, receiver, type } = transaction;
  const dateTime = createdAt ? formatTransactionDate(createdAt) : '';

  const [payerName, setPayerName] = useState<string>('');
  const [receiverName, setReceiverName] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    async function fetchNames() {
      if (typeof payer === 'number' && payer === CURRENT_USER_ID) {
        if (isMounted) setPayerName('You');
      } else if (typeof payer === 'number') {
        const user = await getUser(payer);
        if (isMounted) setPayerName(user?.name || `User ${payer}`);
      } else {
        if (isMounted) setPayerName('Unknown');
      }
      if (typeof receiver === 'number' && receiver === CURRENT_USER_ID) {
        if (isMounted) setReceiverName('You');
      } else if (typeof receiver === 'number') {
        const user = await getUser(receiver);
        if (isMounted) setReceiverName(user?.name || `User ${receiver}`);
      } else {
        if (isMounted) setReceiverName('Unknown');
      }
    }
    fetchNames();
    return () => {
      isMounted = false;
    };
  }, [payer, receiver]);

  const subtitle = [
    dateTime,
    type === 'due' ? `Payer: ${payerName} → Receiver: ${receiverName}` : type,
  ]
    .filter(Boolean)
    .join(' \u2022 ');

  // Determine if the transaction is positive (money received) or negative (money paid)
  // For the current user, if they are the receiver, it's positive; if payer, negative
  let isPositive: boolean | undefined = undefined;
  if (typeof receiver === 'number' && typeof payer === 'number') {
    if (receiver === CURRENT_USER_ID) isPositive = true;
    else if (payer === CURRENT_USER_ID) isPositive = false;
  }

  return (
    <ListItem
      title={description || '-'}
      subtitle={subtitle}
      rightElement={
        <BalanceDisplay amount={amount} isPositive={isPositive} size="medium" />
      }
      className="border-b border-gray-100 bg-white dark:border-gray-700 dark:bg-gray-900"
      onPress={() => router.push(`/add?type=due&editId=${transaction.id}`)}
    />
  );
};

export default TransactionListItem;
