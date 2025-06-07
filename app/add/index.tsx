import { View } from '@/components/Themed';
import { Button, InputController } from '@/components/ui';
import { useThemeColors } from '@/components/useThemeColor';
import { usersTable } from '@/db/schema';
import { addUser } from '@/utils/data/user';
import { Stack, router } from 'expo-router';
import { useForm } from 'react-hook-form';

export default function Add() {
  const colors = useThemeColors();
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
          headerStyle: { backgroundColor: colors.headerBackground },
          headerTintColor: colors.headerTint,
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
      <Button
        title="Add User"
        variant="primary"
        fullWidth
        onPress={handleSubmit(onSubmit)}
      />
    </View>
  );
}
