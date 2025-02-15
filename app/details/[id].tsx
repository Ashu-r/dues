import { View, Text } from '@/components/Themed';
import { useLocalSearchParams, Stack } from 'expo-router';

export default function DetailsScreen() {
  const { id } = useLocalSearchParams();

  return (
    <View>
      <Stack.Screen
        options={{
          title: 'Details',
          headerStyle: {
            backgroundColor: '#f4511e',
          },
          headerTintColor: '#fff',
        }}
      />

      <Text>Details for item {id}</Text>

      {/* Add more details about your item here */}
    </View>
  );
}
