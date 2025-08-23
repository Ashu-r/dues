import { View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { addDueWithValidation, getDueById, updateDue } from '@/utils/data/dues';
import { getUser, User } from '@/utils/data/user';
import logger from '@/utils/logger';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, Text } from 'react-native';
import Button from './Button';
import CurrencyInputController from './controllers/CurrencyInputController';
import InputController from './controllers/InputController';
import UserAvatar from './UserAvatar';

type TransactionType = 'paid' | 'received';

interface DueFormData {
  otherUserId: number;
  transactionType: TransactionType;
  amount: number;
  description: string;
}

interface DueFormProps {
  appUserId: number;
  preFilledOtherUserId?: number;
}

export default function DueForm({
  appUserId,
  preFilledOtherUserId,
}: DueFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paidToUser, setPaidToUser] = useState<User | null>(null);

  const { userId, editId } = useLocalSearchParams();

  const { control, handleSubmit, watch, setValue } = useForm<DueFormData>({
    defaultValues: {
      otherUserId: preFilledOtherUserId,
      transactionType: 'paid',
      amount: 0,
      description: '',
    },
  });

  const loadData = useCallback(async () => {
    if (userId) {
      const userData = await getUser(parseInt(userId as string));
      setPaidToUser(userData);
    }

    // If editId provided, load existing due and prefill form
    if (editId) {
      const due = await getDueById(parseInt(editId as string));
      if (due) {
        // Determine transaction type relative to appUserId
        const transactionType: TransactionType =
          due.payer === appUserId ? 'paid' : 'received';

        setValue(
          'otherUserId',
          due.payer === appUserId ? due.receiver! : due.payer!,
        );
        setValue('transactionType', transactionType);
        setValue('amount', due.amount);
        setValue('description', due.description || '');

        // Also set paidToUser for avatar header
        const otherUserId =
          due.payer === appUserId ? due.receiver! : due.payer!;
        const otherUser = await getUser(otherUserId);
        setPaidToUser(otherUser);
      }
    }
  }, [userId, editId, appUserId, setValue]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const transactionType = watch('transactionType');

  const onSubmit = async (data: DueFormData) => {
    setIsSubmitting(true);
    try {
      // Map payer/receiver based on transaction type
      const payer =
        data.transactionType === 'paid' ? appUserId : data.otherUserId;
      const receiver =
        data.transactionType === 'paid' ? data.otherUserId : appUserId;

      if (editId) {
        // Update existing due
        const updated = await updateDue(parseInt(editId as string), {
          payer,
          receiver,
          amount: data.amount,
          description: data.description || undefined,
        });

        if (updated) {
          Alert.alert('Success', 'Transaction updated successfully!', [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]);
        } else {
          Alert.alert(
            'Error',
            'Failed to update transaction. Please try again.',
          );
        }
      } else {
        const result = await addDueWithValidation(
          payer,
          receiver,
          data.amount,
          data.description || undefined,
        );

        if (result) {
          Alert.alert('Success', 'Transaction created successfully!', [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]);
        } else {
          Alert.alert(
            'Error',
            'Failed to create transaction. Please try again.',
          );
        }
      }
    } catch (error) {
      logger.error('Error creating transaction:', error);
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to create transaction',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="h-full p-4">
      <View
        className="mb-4 flex-row items-center rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        style={{ minHeight: 64 }}
      >
        {/* Avatar/Icon */}
        <UserAvatar
          name={paidToUser?.name}
          size={48}
          style={{ marginRight: 16, overflow: 'hidden' }}
        />
        {/* User Info */}
        <View className="flex-1">
          <Text className="mb-1 text-base text-gray-500">Paying to:</Text>
          {paidToUser ? (
            <Text className="text-lg font-semibold text-gray-900">
              {paidToUser.name}
            </Text>
          ) : (
            <Text className="text-lg text-gray-400">Loading user...</Text>
          )}
        </View>
      </View>

      <View className="mb-4 mt-2 flex-row">
        <Button
          title="Paid to"
          variant={transactionType === 'paid' ? 'success' : 'secondary'}
          onPress={() => setValue('transactionType', 'paid')}
          style={{
            flex: 1,
            marginRight: 8,
            backgroundColor: transactionType === 'paid' ? '#22c55e' : '#e5e7eb', // green or light gray
          }}
          textColor={transactionType === 'paid' ? '#fff' : '#111827'}
        />
        <Button
          title="Received from"
          variant={transactionType === 'received' ? 'primary' : 'secondary'}
          onPress={() => setValue('transactionType', 'received')}
          style={{
            flex: 1,
            marginLeft: 8,
            backgroundColor:
              transactionType === 'received'
                ? Colors.light.statusBarBackground
                : '#e5e7eb', // blue or light gray
          }}
          textColor={transactionType === 'received' ? '#fff' : '#111827'}
        />
      </View>

      <CurrencyInputController
        label="Amount"
        name="amount"
        control={control}
        rules={{
          required: 'Please enter an amount',
          validate: {
            positive: (value) =>
              (typeof value === 'number' && value > 0) ||
              'Amount must be greater than 0',
          },
        }}
        placeholder="0.00"
      />

      <InputController
        label="Description (Optional)"
        name="description"
        control={control}
        placeholder="What is this Transaction for?"
        multiline
        numberOfLines={3}
      />

      <Button
        title={
          isSubmitting
            ? editId
              ? 'Updating Transaction...'
              : 'Creating Transaction...'
            : editId
              ? 'Update Transaction'
              : 'Create Transaction'
        }
        variant="primary"
        fullWidth
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      />
    </View>
  );
}
