import { View } from '@/components/Themed';
import EmptyState from '@/components/ui/EmptyState';
import SearchBar from '@/components/ui/SearchBar';
import TransactionFilterPanel from '@/components/ui/TransactionFilterPanel';
import TransactionListItem from '@/components/ui/TransactionListItem';
import { TextSecondary } from '@/components/ui/Typography';
import { useDebounce } from '@/components/useDebounce';
import { usePaginatedData } from '@/components/usePaginatedData';
import { useThemeColor } from '@/components/useThemeColor';
import { CategoryId } from '@/constants/Categories';
import { useTranslation } from '@/hooks/useTranslation';
import {
  getTransactionsWithUsers,
  TransactionWithUsers,
} from '@/utils/data/dues';
import { CURRENT_USER_ID, getUser, User } from '@/utils/data/user';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, SectionList } from 'react-native';

const TransactionsScreen: React.FC = () => {
  const { userId: userIdParam } = useLocalSearchParams<{ userId?: string }>();
  const filterUserId = userIdParam ? parseInt(userIdParam) : undefined;
  const { t } = useTranslation();

  const backgroundColor = useThemeColor({}, 'screenBackground');
  const mutedColor = useThemeColor({}, 'textMuted');

  const [search, setSearch] = useState('');
  const [filterUser, setFilterUser] = useState<User | null>(null);
  const [filterCategory, setFilterCategory] = useState<CategoryId | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    if (filterUserId) {
      getUser(filterUserId).then((user) => {
        if (user) {
          setFilterUser(user);
        }
      });
    }
  }, [filterUserId]);

  const handleUserSelect = useCallback((user: User | null) => {
    setFilterUser(user);
    if (user) {
      router.setParams({ userId: user.id.toString() });
    } else {
      router.setParams({ userId: undefined });
    }
  }, []);

  const handleClearAllFilters = useCallback(() => {
    setFilterUser(null);
    setFilterCategory(null);
    setStartDate(null);
    setEndDate(null);
    router.setParams({ userId: undefined });
  }, []);

  const fetchTransactionsFunction = useCallback(
    (limit: number, offset: number) =>
      getTransactionsWithUsers(
        CURRENT_USER_ID,
        limit,
        offset,
        'all',
        debouncedSearch,
        filterUser?.id,
        startDate,
        endDate,
        filterCategory,
      ),
    [debouncedSearch, filterUser?.id, startDate, endDate, filterCategory],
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

  const getEmptyMessage = () => {
    const hasFilters = filterUser || startDate || endDate || filterCategory;
    if (hasFilters) {
      return t('empty.noTransactionsFiltered');
    }
    return t('empty.noTransactionsFound');
  };

  const renderHeader = () => (
    <View className="bg-white pb-2 dark:bg-gray-900">
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder={t('common.search')}
      />

      <TransactionFilterPanel
        selectedUser={filterUser}
        onUserSelect={handleUserSelect}
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        selectedCategory={filterCategory}
        onCategorySelect={setFilterCategory}
        onClearAll={handleClearAllFilters}
      />
    </View>
  );

  if (loading && transactions.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          {renderHeader()}
          <View className="flex-1 items-center justify-center py-8">
            <ActivityIndicator size="large" color={mutedColor} />
          </View>
        </ScrollView>
      </View>
    );
  }

  if (sections.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          {renderHeader()}
          <EmptyState
            title={t('empty.noTransactions')}
            message={getEmptyMessage()}
          />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor }}>
      {renderHeader()}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TransactionListItem
            transaction={item}
            payerName={item.payerName}
            receiverName={item.receiverName}
            onDataChange={refresh}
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
    </View>
  );
};

export default TransactionsScreen;
