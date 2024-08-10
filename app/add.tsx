import { Text, View } from '@/components/Themed';
import { Stack } from 'expo-router';

export default function Add() {
  return (
    <View>
      <Stack.Screen
        options={{
          title: 'My home 3',
          headerStyle: { backgroundColor: '#f4511e' },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      />
      <Text>Add new</Text>
    </View>
  );
}
