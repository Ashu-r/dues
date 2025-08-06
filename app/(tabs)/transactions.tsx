import EmptyState from '@/components/ui/EmptyState';
import SearchBar from '@/components/ui/SearchBar';
import TransactionList from '@/components/ui/TransactionList';
import { useThemeColor } from '@/components/useThemeColor';
import { Transaction, getPendingDues } from '@/utils/data/dues';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

const TransactionsScreen: React.FC = () => {
  const backgroundColor = useThemeColor({}, 'screenBackground');
  const mutedColor = useThemeColor({}, 'textMuted');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filtered, setFiltered] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  //   const [startDate, setStartDate] = useState<Date | null>(null);
  //   const [endDate, setEndDate] = useState<Date | null>(null);

  // TODO: Replace with actual user ID from auth context
  const userId = 1;

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getPendingDues(userId, 100, 0);
      setTransactions(data);
    } catch {
      setTransactions([]);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    let filteredTx = transactions;

    // Filter by search
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filteredTx = filteredTx.filter(
        (tx) =>
          tx.description?.toLowerCase().includes(q) ||
          tx.amount.toString().includes(q),
      );
    }

    // Filter by date
    // if (startDate) {
    //   filteredTx = filteredTx.filter(
    //     (tx) => tx.createdAt && new Date(tx.createdAt) >= startDate,
    //   );
    // }
    // if (endDate) {
    //   filteredTx = filteredTx.filter(
    //     (tx) => tx.createdAt && new Date(tx.createdAt) <= endDate,
    //   );
    // }

    setFiltered(filteredTx);
  }, [transactions, search]);

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search transactions"
      />
      {/* <DateFilter
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={handleStartDate}
        onEndDateChange={handleEndDate}
      /> */}
      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 32 }}
          size="large"
          color={mutedColor}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Transactions"
          message="You have no transactions matching your filters."
        />
      ) : (
        <TransactionList transactions={filtered} />
      )}
    </View>
  );
};

export default TransactionsScreen;
