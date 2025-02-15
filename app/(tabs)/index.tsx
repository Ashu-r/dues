import { Text, View } from '@/components/Themed';
import FloatingButton from '@/components/ui/FloatingButton';
import { getList, IItem } from '@/utils/data/main';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable } from 'react-native';

export default function Tab() {
  const [items, setItems] = useState<IItem[]>([]);

  useFocusEffect(() => {
    getList().then((items) => setItems(items));
  });

  return (
    <View className="h-full">
      <FlatList
        data={items}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/details/${item.id}`)}>
            <View>
              <Text>{item.name}</Text>
            </View>
          </Pressable>
        )}
        keyExtractor={(item) => item?.id}
        ListEmptyComponent={<Text>No items</Text>}
      />
      <FloatingButton onPress={() => router.push('/add')} />
    </View>
  );
}
