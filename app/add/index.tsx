import { View } from '@/components/Themed';
import { Button, DueForm, InputController } from '@/components/ui';
import { usersTable } from '@/db/schema';
import { addUser } from '@/utils/data/user';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { useForm } from 'react-hook-form';

function UserForm() {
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

export default function Add() {
  const params = useLocalSearchParams();

  // Parse query parameters
  const type = params.type as string;
  const userId = params.userId
    ? parseInt(params.userId as string, 10)
    : undefined;

  // Determine what to render based on type parameter
  const content = useMemo(() => {
    switch (type) {
      case 'due': {
        const CURRENT_USER_ID = 0;
        return (
          <DueForm appUserId={CURRENT_USER_ID} preFilledOtherUserId={userId} />
        );
      }
      case 'user':
      default:
        return <UserForm />;
    }
  }, [type, userId]);

  return content;
}
