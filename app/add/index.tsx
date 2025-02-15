import { Text, View } from '@/components/Themed';
import { addItem, clearAll, IItemPayload } from '@/utils/data/main';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button, TextInput } from 'react-native';
import * as Contacts from 'expo-contacts';
import { useForm } from 'react-hook-form';
import InputController from '@/components/ui/controllers/InputController';

export default function Add() {
  const { control, handleSubmit } = useForm({
    defaultValues: {
      name: '',
    },
  });

  const onSubmit = (data: IItemPayload) => {
    addItem(data).then(() => router.back());
  };

  return (
    <View className="h-full p-4">
      <Stack.Screen
        options={{
          title: 'Add',
          headerStyle: { backgroundColor: '#f4511e' },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      />
      <InputController
        label="Display Name"
        name="name"
        control={control}
        rules={{ required: 'Please enter a name' }}
      />
      <Button title="Add" onPress={handleSubmit(onSubmit)} />
    </View>
  );
}
