import { Text, View } from '@/components/Themed';
import FloatingButton from '@/components/ui/FloatingButton';
import { getList, IItem } from '@/utils/data/main';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList } from 'react-native';

export default function Tab() {
  const [items, setItems] = useState<IItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadItems = async () => {
        const loadedItems = await getList();
        setItems(loadedItems);
      };
      loadItems();
    }, []),
  );

  return (
    <View className="h-full">
      <FlatList
        data={items}
        renderItem={({ item }) => <Text>{item.id}</Text>}
        ListEmptyComponent={<Text>No items</Text>}
      />
      <FloatingButton onPress={() => router.push('/add')} />
    </View>
  );
}
