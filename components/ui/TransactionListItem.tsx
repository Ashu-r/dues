import { Transaction } from '@/utils/data/dues';
import { CURRENT_USER_ID, getUser } from '@/utils/data/user';
import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import ListItem from './ListItem';

interface TransactionListItemProps {
  transaction: Transaction;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({
  transaction,
}) => {
  const { amount, description, createdAt, payer, receiver, type } = transaction;
  const date = createdAt ? new Date(createdAt).toLocaleDateString() : '';
  const formattedAmount = `₹${(amount / 100).toFixed(2)}`;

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
    date,
    type === 'due' ? `Payer: ${payerName} → Receiver: ${receiverName}` : type,
  ]
    .filter(Boolean)
    .join(' \u2022 ');

  return (
    <ListItem
      title={description || 'No description'}
      subtitle={subtitle}
      rightElement={
        <Text className="text-base font-semibold text-green-700 dark:text-green-400">
          {formattedAmount}
        </Text>
      }
      className="border-b border-gray-100 bg-white dark:border-gray-700 dark:bg-gray-900"
    />
  );
};

export default TransactionListItem;
