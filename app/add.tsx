import { Text, View } from '@/components/Themed';
import { addItem } from '@/utils/data/main';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Button, TextInput } from 'react-native';

export default function Add() {
  const [value, setValue] = useState('');
  return (
    <View className="h-full">
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: '#f4511e' },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      />
      <TextInput
        inputMode="numeric"
        placeholder="Add"
        value={value}
        onChangeText={setValue}
      />
      <Button
        title="Add"
        onPress={() => {
          addItem({ id: parseInt(value), name: 'test' });
        }}
      />
    </View>
  );
}
