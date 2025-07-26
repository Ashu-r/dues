import { View } from '@/components/Themed';
import { addDueWithValidation } from '@/utils/data/dues';
import logger from '@/utils/logger';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from 'react-native';
import Button from './Button';
import CurrencyInputController from './controllers/CurrencyInputController';
import InputController from './controllers/InputController';
import UserPickerController from './controllers/UserPickerController';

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

  const { control, handleSubmit, watch, setValue } = useForm<DueFormData>({
    defaultValues: {
      otherUserId: preFilledOtherUserId,
      transactionType: 'paid',
      amount: 0,
      description: '',
    },
  });

  const transactionType = watch('transactionType');

  const onSubmit = async (data: DueFormData) => {
    setIsSubmitting(true);
    try {
      // Map payer/receiver based on transaction type
      const payer =
        data.transactionType === 'paid' ? appUserId : data.otherUserId;
      const receiver =
        data.transactionType === 'paid' ? data.otherUserId : appUserId;

      const result = await addDueWithValidation(
        payer,
        receiver,
        data.amount,
        data.description || undefined,
      );

      if (result) {
        Alert.alert('Success', 'Due created successfully!', [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]);
      } else {
        Alert.alert('Error', 'Failed to create due. Please try again.');
      }
    } catch (error) {
      logger.error('Error creating due:', error);
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to create due',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="h-full p-4">
      <UserPickerController
        label="User"
        name="otherUserId"
        control={control}
        rules={{ required: 'Please select the other party' }}
        placeholder="Select user"
        excludeUserId={appUserId}
        preSelectedUserId={preFilledOtherUserId}
      />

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
              transactionType === 'received' ? '#2563eb' : '#e5e7eb', // blue or light gray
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
        placeholder="What is this due for?"
        multiline
        numberOfLines={3}
      />

      <Button
        title={isSubmitting ? 'Creating Due...' : 'Create Due'}
        variant="primary"
        fullWidth
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      />
    </View>
  );
}
