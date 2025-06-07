import { View } from '@/components/Themed';
import { EmptyState, FloatingButton, ListItem } from '@/components/ui';
import { useThemeColors } from '@/components/useThemeColor';
import { usersTable } from '@/db/schema';
import { getAllUsers } from '@/utils/data/user';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList } from 'react-native';

export default function Tab() {
  const colors = useThemeColors();
  const [users, setUsers] = useState<(typeof usersTable.$inferSelect)[] | null>(
    null,
  );

  useFocusEffect(
    useCallback(() => {
      getAllUsers().then((users) => setUsers(users));
    }, []),
  );

  return (
    <View
      className="h-full"
      style={{ backgroundColor: colors.screenBackground }}
    >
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
