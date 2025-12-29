import { View } from '@/components/Themed';
import DateTimePickerController from '@/components/ui/controllers/DateTimePickerController';
import { useThemeColors } from '@/components/useThemeColor';
import { addDueWithValidation, getDueById, updateDue } from '@/utils/data/dues';
import { getUser, User } from '@/utils/data/user';
import logger from '@/utils/logger';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Keyboard, Platform, Pressable, TextInput } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Button from './Button';
import CurrencyInputController from './controllers/CurrencyInputController';
import InputController from './controllers/InputController';
import { useToast } from './Toast';
import { TextMuted, TextPrimary, TextSecondary } from './Typography';
import UserAvatar from './UserAvatar';

type TransactionType = 'paid' | 'received';

interface DueFormData {
  otherUserId: number;
  transactionType: TransactionType;
  amount: number;
  description: string;
  date: Date;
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
  const colors = useThemeColors();

  // Refs for input focus chaining
  const amountInputRef = useRef<TextInput>(null);
  const descriptionInputRef = useRef<TextInput>(null);

  const { userId, editId } = useLocalSearchParams();
  const { showToast } = useToast();

  const { control, handleSubmit, watch, setValue } = useForm<DueFormData>({
    defaultValues: {
      otherUserId: preFilledOtherUserId,
      transactionType: 'paid',
      amount: 0,
      description: '',
      date: new Date(),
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
        setValue('date', new Date(due.createdAt));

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
          createdAt: data.date.toISOString(),
        });

        if (updated) {
          showToast('Transaction updated successfully!', 'success');
          router.back();
        } else {
          showToast('Failed to update transaction. Please try again.', 'error');
        }
      } else {
        const result = await addDueWithValidation(
          payer,
          receiver,
          data.amount,
          data.description || undefined,
          data.date,
        );

        if (result) {
          showToast('Transaction created successfully!', 'success');
          router.back();
        } else {
          showToast('Failed to create transaction. Please try again.', 'error');
        }
      }
    } catch (error) {
      logger.error('Error creating transaction:', error);
      showToast(
        error instanceof Error ? error.message : 'Failed to create transaction',
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      enableOnAndroid={true}
      enableAutomaticScroll={true}
      extraScrollHeight={Platform.OS === 'ios' ? 120 : 80}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View
        className="mb-4 flex-row items-center rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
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
          <TextSecondary className="mb-1 text-base">
            {transactionType === 'paid' ? 'Paying to:' : 'Received from:'}
          </TextSecondary>
          {paidToUser ? (
            <TextPrimary className="text-lg font-semibold">
              {paidToUser.name}
            </TextPrimary>
          ) : (
            <TextMuted className="text-lg">Loading user...</TextMuted>
          )}
        </View>
      </View>

      <View className="mb-4 mt-2 flex-row">
        <Pressable
          className="mr-2 flex-1 items-center justify-center rounded-lg py-3"
          style={{
            backgroundColor:
              transactionType === 'paid'
                ? colors.balanceNegative
                : colors.listItemBackground,
            borderWidth: 1,
            borderColor:
              transactionType === 'paid'
                ? colors.balanceNegative
                : colors.listItemBorder,
          }}
          onPress={() => setValue('transactionType', 'paid')}
        >
          <TextPrimary
            className="font-semibold"
            style={{
              color: transactionType === 'paid' ? '#fff' : colors.textPrimary,
            }}
          >
            Paid to
          </TextPrimary>
        </Pressable>
        <Pressable
          className="ml-2 flex-1 items-center justify-center rounded-lg py-3"
          style={{
            backgroundColor:
              transactionType === 'received'
                ? colors.balancePositive
                : colors.listItemBackground,
            borderWidth: 1,
            borderColor:
              transactionType === 'received'
                ? colors.balancePositive
                : colors.listItemBorder,
          }}
          onPress={() => setValue('transactionType', 'received')}
        >
          <TextPrimary
            className="font-semibold"
            style={{
              color:
                transactionType === 'received' ? '#fff' : colors.textPrimary,
            }}
          >
            Received from
          </TextPrimary>
        </Pressable>
      </View>

      <CurrencyInputController
        ref={amountInputRef}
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
        returnKeyType="next"
        onSubmitEditing={() => descriptionInputRef.current?.focus()}
        blurOnSubmit={false}
      />

      <InputController
        ref={descriptionInputRef}
        label="Description (Optional)"
        name="description"
        control={control}
        placeholder="What is this Transaction for?"
        multiline
        numberOfLines={3}
        returnKeyType="done"
        onSubmitEditing={() => Keyboard.dismiss()}
        blurOnSubmit={true}
      />

      <DateTimePickerController
        label="Date and Time"
        name="date"
        control={control}
        rules={{
          required: 'Please select a date',
        }}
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
    </KeyboardAwareScrollView>
  );
}
