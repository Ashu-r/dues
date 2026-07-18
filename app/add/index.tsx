import {
  Button,
  DueForm,
  FormContainer,
  GuidedDueForm,
  InputController,
  SplitForm,
} from '@/components/ui';
import { usersTable } from '@/db/schema';
import { addUser, CURRENT_USER_ID } from '@/utils/data/user';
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
    <FormContainer>
      <InputController
        label="Display Name"
        name="name"
        control={control}
        rules={{ required: 'Please enter a name' }}
        returnKeyType="done"
      />
      <Button
        title="Add User"
        variant="primary"
        fullWidth
        onPress={handleSubmit(onSubmit)}
      />
    </FormContainer>
  );
}

export default function Add() {
  const params = useLocalSearchParams();

  // Parse query parameters
  const type = params.type as string;
  const userId = params.userId
    ? parseInt(params.userId as string, 10)
    : undefined;
  const editId = params.editId as string | undefined;

  // Determine what to render based on type parameter
  const content = useMemo(() => {
    switch (type) {
      case 'due': {
        // Edit mode: full form
        if (editId) {
          return (
            <DueForm
              appUserId={CURRENT_USER_ID}
              preFilledOtherUserId={userId}
            />
          );
        }
        // Create mode: Use guided accordion wizard
        return (
          <GuidedDueForm
            appUserId={CURRENT_USER_ID}
            preFilledOtherUserId={userId}
          />
        );
      }
      case 'split': {
        return <SplitForm appUserId={CURRENT_USER_ID} />;
      }
      case 'user':
      default:
        return <UserForm />;
    }
  }, [type, userId, editId]);

  return content;
}
