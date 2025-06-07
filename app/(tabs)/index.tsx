import { View } from '@/components/Themed';
import { EmptyState, FloatingButton, ListItem } from '@/components/ui';
import { usersTable } from '@/db/schema';
import { getAllUsers } from '@/utils/data/user';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList } from 'react-native';

export default function Tab() {
  const [users, setUsers] = useState<(typeof usersTable.$inferSelect)[] | null>(
    null,
  );

  useFocusEffect(
    useCallback(() => {
      getAllUsers().then((users) => setUsers(users));
    }, []),
  );

  return (
    <View className="h-full">
      <FlatList
        data={users}
        renderItem={({ item }) => (
          <ListItem
            title={item.name}
            showChevron
            onPress={() => router.push(`/details/${item.id}`)}
          />
        )}
        keyExtractor={(item) => item?.id.toString()}
        ListEmptyComponent={
          <EmptyState
            title="No users yet"
            message="Add your first user to start tracking expenses"
          />
        }
      />
      <FloatingButton onPress={() => router.push('/add')} />
    </View>
  );
}
