import { View } from '@/components/Themed';
import {
  EmptyState,
  FloatingButton,
  ListItem,
  SearchBar,
} from '@/components/ui';
import { useDebounce } from '@/components/useDebounce';
import { usePaginatedData } from '@/components/usePaginatedData';
import { useThemeColors } from '@/components/useThemeColor';
import { usersTable } from '@/db/schema';
import { getAllUsers } from '@/utils/data/user';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList } from 'react-native';

export default function Tab() {
  const colors = useThemeColors();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const fetchUsersFunction = useCallback(
    (limit: number, offset: number) =>
      getAllUsers(limit, offset, debouncedSearch),
    [debouncedSearch],
  );

  const {
    data: users,
    loading,
    loadingMore,
    loadMore,
    refresh,
  } = usePaginatedData<typeof usersTable.$inferSelect>(fetchUsersFunction);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return (
    <View
      className="h-full"
      style={{ backgroundColor: colors.screenBackground }}
    >
      <View className="bg-white pb-2 dark:bg-gray-900">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search users..."
        />
      </View>

      <FlatList
        data={users}
        contentContainerStyle={{ paddingVertical: 8 }}
        renderItem={({ item }) => (
          <ListItem
            title={item.name}
            showChevron
            onPress={() => router.push(`/details/${item.id}`)}
          />
        )}
        keyExtractor={(item) => item?.id.toString()}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              title="No users yet"
              message="Add your first user to start tracking expenses"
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
      <FloatingButton onPress={() => router.push('/add')} />
    </View>
  );
}
