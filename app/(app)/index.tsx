import { Text, View } from '@/components/Themed';
import { Stack } from 'expo-router';

export default function TabOneScreen() {
  return (
    <View className="flex align-center justify-center">
      <Stack.Screen name="TabOneScreen" />
      <Text>Tab One</Text>
    </View>
  );
}
