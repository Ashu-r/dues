import { Text, View } from '@/components/Themed';
import FloatingButton from '@/components/ui/FloatingButton';
import { usersTable } from '@/db/schema';
import { getAllUsers } from '@/utils/data/user';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable } from 'react-native';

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
          <Pressable
            className="h-12 px-4"
            android_ripple={{ color: 'rgba(0, 0, 0, 0.1)' }}
            onPress={() => router.push(`/details/${item.id}`)}
          >
            <View className="bg-transparent my-auto">
              <Text>{item.name}</Text>
            </View>
          </Pressable>
        )}
        keyExtractor={(item) => item?.id.toString()}
        ListEmptyComponent={<Text>No items</Text>}
      />
      <FloatingButton onPress={() => router.push('/add')} />
    </View>
  );
}
