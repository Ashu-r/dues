import { View } from '@/components/Themed';
import EmptyState from '@/components/ui/EmptyState';
import SearchBar from '@/components/ui/SearchBar';
import TransactionListItem from '@/components/ui/TransactionListItem';
import { TextPrimary, TextSecondary } from '@/components/ui/Typography';
import { useDebounce } from '@/components/useDebounce';
import { usePaginatedData } from '@/components/usePaginatedData';
import { useThemeColor } from '@/components/useThemeColor';
import { usersTable } from '@/db/schema';
import {
  getTransactionsWithUsers,
  TransactionWithUsers,
} from '@/utils/data/dues';
import { CURRENT_USER_ID, getUser } from '@/utils/data/user';
import AntDesign from '@expo/vector-icons/AntDesign';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  TouchableOpacity,
} from 'react-native';

type FilterType = 'all' | 'pending' | 'settled';

const TransactionsScreen: React.FC = () => {
  const { userId: userIdParam } = useLocalSearchParams<{ userId?: string }>();
  const filterUserId = userIdParam ? parseInt(userIdParam) : undefined;

  const backgroundColor = useThemeColor({}, 'screenBackground');
  const mutedColor = useThemeColor({}, 'textMuted');

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<FilterType>('all');
  const [filterUser, setFilterUser] = useState<
    typeof usersTable.$inferSelect | null
  >(null);
  const debouncedSearch = useDebounce(search, 500);

  // Fetch filter user details when userId param is present
  useEffect(() => {
    if (filterUserId) {
      getUser(filterUserId).then(setFilterUser);
    } else {
      setFilterUser(null);
    }
  }, [filterUserId]);

  const fetchTransactionsFunction = useCallback(
    (limit: number, offset: number) =>
      getTransactionsWithUsers(
        CURRENT_USER_ID,
        limit,
        offset,
        activeTab,
        debouncedSearch,
        filterUserId,
      ),
    [activeTab, debouncedSearch, filterUserId],
  );

  const {
    data: transactions,
    loading,
    loadingMore,
    loadMore,
    refresh,
  } = usePaginatedData<TransactionWithUsers>(fetchTransactionsFunction);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const clearFilter = () => {
    router.setParams({ userId: undefined });
  };

  // Group by date
  const sections = useMemo(() => {
    const groups: { [key: string]: TransactionWithUsers[] } = {};
    transactions.forEach((tx) => {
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
  }, [transactions]);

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

  const emptyMessage = filterUser
    ? `No ${activeTab === 'all' ? '' : activeTab + ' '}transactions with ${filterUser.name}.`
    : `No ${activeTab} transactions found.`;

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View className="bg-white pb-2 dark:bg-gray-900">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search..."
        />

        {/* User filter indicator */}
        {filterUser && (
          <View className="mx-4 mb-2 flex-row items-center justify-between rounded-lg bg-blue-50 px-3 py-2 dark:bg-blue-900/30">
            <TextPrimary className="text-sm">
              Showing transactions with{' '}
              <TextPrimary className="font-semibold">
                {filterUser.name}
              </TextPrimary>
            </TextPrimary>
            <Pressable onPress={clearFilter} hitSlop={8}>
              <AntDesign name="close" size={18} color={mutedColor} />
            </Pressable>
          </View>
        )}

        <View className="flex-row border-b border-gray-100 px-4 dark:border-gray-800">
          {renderTab('all', 'All')}
          {renderTab('pending', 'Pending')}
          {renderTab('settled', 'Settled')}
        </View>
      </View>

      {loading && transactions.length === 0 ? (
        <ActivityIndicator
          style={{ marginTop: 32 }}
          size="large"
          color={mutedColor}
        />
      ) : sections.length === 0 ? (
        <EmptyState title="No Transactions" message={emptyMessage} />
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
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore ? (
              <View className="py-4">
                <ActivityIndicator size="small" color={mutedColor} />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
};

export default TransactionsScreen;
