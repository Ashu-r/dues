import { Transaction } from '@/utils/data/dues';
import React from 'react';
import { FlatList, View } from 'react-native';
import TransactionListItem from './TransactionListItem';

interface TransactionListProps {
  transactions: (Transaction & {
    payerName?: string;
    receiverName?: string;
  })[];
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  ListFooterComponent?: React.ReactElement;
  onDataChange?: () => void;
}

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onEndReached,
  onEndReachedThreshold,
  ListFooterComponent,
  onDataChange,
}) => {
  const [expandedId, setExpandedId] = React.useState<number | null>(null);

  const handleToggle = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <FlatList
      data={transactions}
      keyExtractor={(item) => item.id?.toString() ?? Math.random().toString()}
      renderItem={({ item }) => (
        <TransactionListItem
          transaction={item}
          payerName={item.payerName}
          receiverName={item.receiverName}
          onDataChange={onDataChange}
          isExpanded={expandedId === item.id}
          onToggle={() => handleToggle(item.id)}
        />
      )}
      ItemSeparatorComponent={() => (
        <View className="h-1 bg-gray-50 dark:bg-gray-900" />
      )}
      ListEmptyComponent={null}
      contentContainerStyle={{ paddingBottom: 16 }}
      onEndReached={onEndReached}
      onEndReachedThreshold={onEndReachedThreshold}
      ListFooterComponent={ListFooterComponent}
    />
  );
};

export default TransactionList;
