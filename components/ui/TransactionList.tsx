import { Transaction } from '@/utils/data/dues';
import React from 'react';
import { FlatList, View } from 'react-native';
import TransactionListItem from './TransactionListItem';

interface TransactionListProps {
  transactions: Transaction[];
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions }) => (
  <FlatList
    data={transactions}
    keyExtractor={(item) => item.id?.toString() ?? Math.random().toString()}
    renderItem={({ item }) => <TransactionListItem transaction={item} />}
    ItemSeparatorComponent={() => (
      <View className="h-1 bg-gray-50 dark:bg-gray-900" />
    )}
    ListEmptyComponent={null}
    contentContainerStyle={{ paddingBottom: 16 }}
  />
);

export default TransactionList;
