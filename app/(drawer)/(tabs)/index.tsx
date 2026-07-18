import { useCurrency } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import {
  BalanceDisplay,
  EmptyState,
  FloatingButton,
  ListItem,
  LoadingState,
  SearchBar,
} from '@/components/ui';
import { TextPrimary, TextSecondary } from '@/components/ui/Typography';
import UserAvatar from '@/components/ui/UserAvatar';
import { useDebounce } from '@/components/useDebounce';
import { usePaginatedData } from '@/components/usePaginatedData';
import { useThemeColors } from '@/components/useThemeColor';
import { useTranslation } from '@/hooks/useTranslation';
import { formatAmount } from '@/utils/data/dues';
import {
  BalanceFilter,
  CURRENT_USER_ID,
  getAllUsersWithBalance,
  getTotalBalanceSummary,
  TotalBalanceSummary,
  UserWithBalance,
} from '@/utils/data/user';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';

type TabType = BalanceFilter;

export default function Tab() {
  const colors = useThemeColors();
  const { currency } = useCurrency();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [totalBalance, setTotalBalance] = useState<TotalBalanceSummary | null>(
    null,
  );
  const [refreshing, setRefreshing] = useState(false);
  const debouncedSearch = useDebounce(search, 500);

  const fetchUsersFunction = useCallback(
    (limit: number, offset: number) =>
      getAllUsersWithBalance(
        CURRENT_USER_ID,
        limit,
        offset,
        debouncedSearch,
        activeTab,
      ),
    [debouncedSearch, activeTab],
  );

  const {
    data: users,
    loading,
    loadingMore,
    loadMore,
    refresh,
  } = usePaginatedData<UserWithBalance>(fetchUsersFunction);

  useFocusEffect(
    useCallback(() => {
      refresh();
      getTotalBalanceSummary(CURRENT_USER_ID).then(setTotalBalance);
    }, [refresh]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    await getTotalBalanceSummary(CURRENT_USER_ID).then(setTotalBalance);
    setRefreshing(false);
  }, [refresh]);

  const renderTab = (tab: TabType, label: string, count?: number) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity
        onPress={() => setActiveTab(tab)}
        className={`flex-1 items-center justify-center py-2.5 ${
          isActive
            ? 'border-b-2 border-blue-500'
            : 'border-b border-transparent'
        }`}
      >
        <View className="flex-row items-center bg-transparent">
          {isActive ? (
            <TextPrimary className="text-sm font-semibold">{label}</TextPrimary>
          ) : (
            <TextSecondary className="text-sm">{label}</TextSecondary>
          )}
          {count !== undefined && count > 0 && (
            <View
              className="ml-1.5 rounded-full px-1.5 py-0.5"
              style={{
                backgroundColor: isActive
                  ? colors.balancePositive + '20'
                  : colors.textMuted + '20',
              }}
            >
              <TextSecondary className="text-[10px] font-medium">
                {count}
              </TextSecondary>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const getEmptyMessage = () => {
    switch (activeTab) {
      case 'you_owe':
        return t('empty.noPayments');
      case 'owed_to_you':
        return t('empty.noReceivables');
      default:
        return t('empty.addFirst');
    }
  };

  const renderUserItem = ({ item }: { item: UserWithBalance }) => {
    const hasBalance = item.netBalance !== 0;

    return (
      <ListItem
        title={item.name}
        showChevron
        onPress={() => router.push(`/details/${item.id}`)}
        leftElement={<UserAvatar name={item.name} size={40} />}
        rightElement={
          hasBalance ? (
            <BalanceDisplay
              amount={item.netBalance}
              isPositive={item.netBalance > 0}
              size="small"
            />
          ) : undefined
        }
      />
    );
  };

  const renderBalanceSummary = () => {
    if (!totalBalance) return null;

    const hasAnyBalance =
      totalBalance.totalOwed > 0 || totalBalance.totalOwing > 0;

    if (!hasAnyBalance) {
      return null;
    }

    return (
      <View className="mx-4 mt-2 flex-row items-center justify-center rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800/50">
        {totalBalance.totalOwing > 0 && (
          <View className="flex-row items-center bg-transparent">
            <TextSecondary className="mr-1 text-xs">
              {t('balance.toCollect')}
            </TextSecondary>
            <TextPrimary
              className="text-sm font-semibold"
              style={{ color: colors.balancePositive }}
            >
              {currency.symbol}
              {formatAmount(totalBalance.totalOwing)}
            </TextPrimary>
          </View>
        )}
        {totalBalance.totalOwing > 0 && totalBalance.totalOwed > 0 && (
          <TextSecondary className="mx-2 text-xs">•</TextSecondary>
        )}
        {totalBalance.totalOwed > 0 && (
          <View className="flex-row items-center bg-transparent">
            <TextSecondary className="mr-1 text-xs">
              {t('balance.toPay')}
            </TextSecondary>
            <TextPrimary
              className="text-sm font-semibold"
              style={{ color: colors.balanceNegative }}
            >
              {currency.symbol}
              {formatAmount(totalBalance.totalOwed)}
            </TextPrimary>
          </View>
        )}
      </View>
    );
  };

  if (loading && users.length === 0) {
    return (
      <View
        className="h-full"
        style={{ backgroundColor: colors.screenBackground }}
      >
        <View className="bg-white dark:bg-gray-900">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={t('common.searchPeople')}
          />
        </View>
        <LoadingState message={t('common.loading')} />
        <FloatingButton
          onPress={() => router.push('/add')}
          actions={[
            {
              icon: 'person-add-outline',
              label: 'Add person',
              onPress: () => router.push('/add'),
            },
            {
              icon: 'receipt-outline',
              label: 'Split a bill',
              onPress: () => router.push('/add?type=split'),
            },
          ]}
        />
      </View>
    );
  }

  return (
    <View
      className="h-full"
      style={{ backgroundColor: colors.screenBackground }}
    >
      <View className="bg-white dark:bg-gray-900">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder={t('common.searchPeople')}
        />

        {renderBalanceSummary()}

        <View className="flex-row border-b border-gray-100 px-2 dark:border-gray-800">
          {renderTab('all', t('tabs.everyone'), totalBalance?.totalPeople)}
          {renderTab('you_owe', t('tabs.toPay'), totalBalance?.peopleYouOwe)}
          {renderTab(
            'owed_to_you',
            t('tabs.toReceive'),
            totalBalance?.peopleOweYou,
          )}
        </View>
      </View>

      <FlatList
        data={users}
        contentContainerStyle={{ paddingVertical: 8 }}
        renderItem={renderUserItem}
        keyExtractor={(item) => item?.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.textLink]}
            tintColor={colors.textLink}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              title={t('empty.noPeople')}
              message={getEmptyMessage()}
            />
          ) : null
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View className="py-4">
              <ActivityIndicator size="small" color={colors.textMuted} />
            </View>
          ) : null
        }
      />
      <FloatingButton
        onPress={() => router.push('/add')}
        actions={[
          {
            icon: 'person-add-outline',
            label: 'Add person',
            onPress: () => router.push('/add'),
          },
          {
            icon: 'receipt-outline',
            label: 'Split a bill',
            onPress: () => router.push('/add?type=split'),
          },
        ]}
      />
    </View>
  );
}
