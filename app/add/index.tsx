import { View } from '@/components/Themed';
import InputController from '@/components/ui/controllers/InputController';
import { usersTable } from '@/db/schema';
import { addUser } from '@/utils/data/user';
import { Stack, router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Button } from 'react-native';

export default function Add() {
  const { control, handleSubmit } = useForm({
    defaultValues: {
      name: '',
    },
  });

  const onSubmit = (data: typeof usersTable.$inferInsert) => {
    addUser(data).then(() => router.back());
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
