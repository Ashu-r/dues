import { View } from '@/components/Themed';
import DateTimePickerController from '@/components/ui/controllers/DateTimePickerController';
import { useThemeColors } from '@/components/useThemeColor';
import { useTranslation } from '@/hooks/useTranslation';
import {
  addDueWithValidation,
  deleteDue,
  getDueById,
  updateDue,
} from '@/utils/data/dues';
import { getUser, User } from '@/utils/data/user';
import logger from '@/utils/logger';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Keyboard, Pressable, TextInput } from 'react-native';
import Button from './Button';
import CategoryPicker from './CategoryPicker';
import { ConfirmationDialog } from './ConfirmationDialog';
import CurrencyInputController from './controllers/CurrencyInputController';
import InputController from './controllers/InputController';
import FormContainer from './FormContainer';
import { useToast } from './Toast';
import { TextMuted, TextPrimary, TextSecondary } from './Typography';
import UserAvatar from './UserAvatar';

type TransactionType = 'paid' | 'received';

interface DueFormData {
  otherUserId: number;
  transactionType: TransactionType;
  amount: number;
  description: string;
  category: string;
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
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [paidToUser, setPaidToUser] = useState<User | null>(null);
  const colors = useThemeColors();
  const { t } = useTranslation();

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
      category: 'general',
      date: new Date(),
    },
  });

  const loadData = useCallback(async () => {
    if (userId) {
      const userData = await getUser(parseInt(userId as string));
      setPaidToUser(userData);
    }

    if (editId) {
      const due = await getDueById(parseInt(editId as string));
      if (due) {
        const transactionType: TransactionType =
          due.payer === appUserId ? 'paid' : 'received';

        setValue(
          'otherUserId',
          due.payer === appUserId ? due.receiver! : due.payer!,
        );
        setValue('transactionType', transactionType);
        setValue('amount', due.amount);
        setValue('description', due.description || '');
        setValue('category', due.category || 'general');
        setValue('date', new Date(due.createdAt));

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
      const payer =
        data.transactionType === 'paid' ? appUserId : data.otherUserId;
      const receiver =
        data.transactionType === 'paid' ? data.otherUserId : appUserId;

      if (editId) {
        const updated = await updateDue(parseInt(editId as string), {
          payer,
          receiver,
          amount: data.amount,
          description: data.description || undefined,
          category: data.category,
          createdAt: data.date.toISOString(),
        });

        if (updated) {
          showToast(t('toast.transactionUpdated'), 'success');
          router.back();
        } else {
          showToast(t('toast.transactionUpdateFailed'), 'error');
        }
      } else {
        const result = await addDueWithValidation(
          payer,
          receiver,
          data.amount,
          data.description || undefined,
          data.category,
          data.date,
        );

        if (result) {
          showToast(t('toast.transactionCreated'), 'success');
          router.back();
        } else {
          showToast(t('toast.transactionFailed'), 'error');
        }
      }
    } catch (error) {
      logger.error('Error creating transaction:', error);
      showToast(
        error instanceof Error ? error.message : t('toast.transactionFailed'),
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editId) return;
    setIsSubmitting(true);
    try {
      const deleted = await deleteDue(parseInt(editId as string));
      if (deleted) {
        showToast(t('toast.transactionDeleted'), 'success');
        router.back();
      } else {
        showToast(t('toast.transactionDeletionFailed'), 'error');
      }
    } catch {
      showToast(t('toast.transactionDeletionFailed'), 'error');
    } finally {
      setIsSubmitting(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <FormContainer>
      <View
        className="mb-4 flex-row items-center rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
        style={{ minHeight: 64 }}
      >
        <UserAvatar
          name={paidToUser?.name}
          size={48}
          style={{ marginRight: 16, overflow: 'hidden' }}
        />
        <View className="flex-1">
          <TextSecondary className="mb-1 text-base">
            {transactionType === 'paid'
              ? t('transaction.payingTo')
              : t('transaction.receivingFrom')}
          </TextSecondary>
          {paidToUser ? (
            <TextPrimary className="text-lg font-semibold">
              {paidToUser.name}
            </TextPrimary>
          ) : (
            <TextMuted className="text-lg">{t('common.loading')}</TextMuted>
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
            {t('transaction.paidTo')}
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
            {t('transaction.receivedFrom')}
          </TextPrimary>
        </Pressable>
      </View>

      <CurrencyInputController
        ref={amountInputRef}
        label={t('form.amount')}
        name="amount"
        control={control}
        rules={{
          required: t('validation.amountRequired'),
          validate: {
            positive: (value) =>
              (typeof value === 'number' && value > 0) ||
              t('validation.amountPositive'),
          },
        }}
        placeholder="0.00"
        returnKeyType="next"
        onSubmitEditing={() => descriptionInputRef.current?.focus()}
        blurOnSubmit={false}
      />

      <InputController
        ref={descriptionInputRef}
        label={t('form.description')}
        name="description"
        control={control}
        placeholder={t('form.descriptionPlaceholder')}
        multiline
        numberOfLines={3}
        returnKeyType="done"
        onSubmitEditing={() => Keyboard.dismiss()}
        blurOnSubmit={true}
      />

      <View className="mb-4">
        <TextSecondary className="mb-2 text-sm font-medium">
          {t('form.category')}
        </TextSecondary>
        <CategoryPicker
          selectedCategory={watch('category')}
          onSelect={(cat) => setValue('category', cat)}
        />
      </View>

      <DateTimePickerController
        label={t('form.date')}
        name="date"
        control={control}
        rules={{
          required: t('validation.dateRequired'),
        }}
      />

      <View className="space-y-3">
        <Button
          title={
            isSubmitting
              ? editId
                ? t('form.updatingTransaction')
                : t('form.creatingTransaction')
              : editId
                ? t('form.updateTransaction')
                : t('form.createTransaction')
          }
          variant="primary"
          fullWidth
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        />

        {editId && (
          <Button
            title={t('form.deleteTransaction')}
            variant="danger"
            fullWidth
            onPress={() => setShowDeleteDialog(true)}
            disabled={isSubmitting}
          />
        )}
      </View>

      <ConfirmationDialog
        visible={showDeleteDialog}
        title={t('dialog.deleteTransactionTitle')}
        message={t('dialog.deleteTransactionMessage')}
        confirmText={t('common.delete')}
        cancelText={t('common.cancel')}
        onConfirm={handleDelete}
        onClose={() => setShowDeleteDialog(false)}
        variant="destructive"
      />
    </FormContainer>
  );
}
