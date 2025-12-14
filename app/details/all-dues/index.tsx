import EmptyState from '@/components/ui/EmptyState';
import SearchBar from '@/components/ui/SearchBar';
import TransactionList from '@/components/ui/TransactionList';
import { useDebounce } from '@/components/useDebounce';
import { usePaginatedData } from '@/components/usePaginatedData';
import { useThemeColor } from '@/components/useThemeColor';
import { useThemeHeader } from '@/components/useThemeHeader';
import { usersTable } from '@/db/schema';
import { Transaction, getDuesBetweenUsers } from '@/utils/data/dues';
import { CURRENT_USER_ID, getUser } from '@/utils/data/user';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function AllDuesScreen() {
  const { id } = useLocalSearchParams();
  const userId = parseInt(id as string);
  const { setTitle } = useThemeHeader();
  const backgroundColor = useThemeColor({}, 'screenBackground');
  const mutedColor = useThemeColor({}, 'textMuted');

  const [user, setUser] = useState<typeof usersTable.$inferSelect | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  // Fetch user details separately as it's not paginated
  useLayoutEffect(() => {
    let mounted = true;
    getUser(userId).then((userData) => {
      if (mounted) {
        setUser(userData);
        if (userData) {
          setTitle(`${userData.name} - All Dues`);
        } else {
          setTitle('User Not Found');
        }
      }
    });
    return () => {
      mounted = false;
    };
  }, [userId, setTitle]);

  const fetchDuesFunction = useCallback(
    (limit: number, offset: number) =>
      getDuesBetweenUsers(
        CURRENT_USER_ID,
        userId,
        true, // Include settled
        limit,
        offset,
        debouncedSearch,
      ),
    [userId, debouncedSearch],
  );

  const {
    data: dues,
    loading,
    loadingMore,
    loadMore,
  } = usePaginatedData<Transaction>(fetchDuesFunction);

  if (loading && dues.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor }}>
        <ActivityIndicator
          style={{ marginTop: 32 }}
          size="large"
          color={mutedColor}
        />
      </View>
    );
  }

  if (!user && !loading) {
    return (
      <View style={{ flex: 1, backgroundColor }}>
        <EmptyState
          title="User not found"
          message="No user found for this ID."
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search transactions"
      />
      {dues.length === 0 ? (
        <EmptyState
          title="No Transactions"
          message={`No transactions found between you and ${user?.name}.`}
        />
      ) : (
        <TransactionList
          transactions={dues}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore ? (
              <View className="py-4">
                <ActivityIndicator size="small" color={mutedColor} />
              </View>
            ) : undefined
          }
        />
      )}
    </View>
  );
}
