import { View } from '@/components/Themed';
import EmptyState from '@/components/ui/EmptyState';
import SearchBar from '@/components/ui/SearchBar';
import TransactionListItem from '@/components/ui/TransactionListItem';
import { TextPrimary, TextSecondary } from '@/components/ui/Typography'; // Import Typography components
import { useThemeColor } from '@/components/useThemeColor';
import {
  getTransactionsWithUsers,
  TransactionWithUsers,
} from '@/utils/data/dues';
import { CURRENT_USER_ID } from '@/utils/data/user';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, SectionList, TouchableOpacity } from 'react-native';

type FilterType = 'all' | 'pending' | 'settled';

const TransactionsScreen: React.FC = () => {
  const backgroundColor = useThemeColor({}, 'screenBackground');
  const mutedColor = useThemeColor({}, 'textMuted');

  const [transactions, setTransactions] = useState<TransactionWithUsers[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<FilterType>('all');

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch more to handle client-side filtering if needed, or rely on db filtering
      const data = await getTransactionsWithUsers(
        CURRENT_USER_ID,
        100,
        0,
        activeTab,
      );
      setTransactions(data);
    } catch {
      setTransactions([]);
    }
    setLoading(false);
  }, [activeTab]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Client-side search filtering
  const filteredTransactions = transactions.filter((tx) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    const matchDesc = tx.description?.toLowerCase().includes(q);
    const matchAmount = tx.amount.toString().includes(q);
    const matchPayer = tx.payerName?.toLowerCase().includes(q);
    const matchReceiver = tx.receiverName?.toLowerCase().includes(q);
    return matchDesc || matchAmount || matchPayer || matchReceiver;
  });

  // Group by date
  const sections = React.useMemo(() => {
    const groups: { [key: string]: TransactionWithUsers[] } = {};
    filteredTransactions.forEach((tx) => {
      const date = new Date(tx.createdAt).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(tx);
    });

    return Object.keys(groups)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map((date) => ({
        title: date,
        data: groups[date],
      }));
  }, [filteredTransactions]);

  const renderTab = (tab: FilterType, label: string) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity
        onPress={() => setActiveTab(tab)}
        className={`flex-1 items-center justify-center py-2 ${
          isActive
            ? 'border-b-2 border-blue-500'
            : 'border-b border-transparent'
        }`}
      >
        {isActive ? (
          <TextPrimary className="font-semibold">{label}</TextPrimary>
        ) : (
          <TextSecondary>{label}</TextSecondary>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View className="bg-white pb-2 dark:bg-gray-900">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search..."
        />
        <View className="flex-row border-b border-gray-100 px-4 dark:border-gray-800">
          {renderTab('all', 'All')}
          {renderTab('pending', 'Pending')}
          {renderTab('settled', 'Settled')}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: 32 }}
          size="large"
          color={mutedColor}
        />
      ) : sections.length === 0 ? (
        <EmptyState
          title="No Transactions"
          message={`No ${activeTab} transactions found.`}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TransactionListItem
              transaction={item}
              payerName={item.payerName}
              receiverName={item.receiverName}
            />
          )}
          renderSectionHeader={({ section: { title } }) => (
            <View className="bg-gray-50 px-4 py-2 dark:bg-gray-800">
              <TextSecondary className="text-xs font-semibold">
                {title}
              </TextSecondary>
            </View>
          )}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default TransactionsScreen;
