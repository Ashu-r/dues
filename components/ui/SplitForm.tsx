import { useCurrency } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import {
  computeSplitShares,
  createSplitDues,
  formatAmount,
} from '@/utils/data/dues';
import { getAllUsers, User } from '@/utils/data/user';
import logger from '@/utils/logger';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, ScrollView } from 'react-native';
import Button from './Button';
import CategoryPicker from './CategoryPicker';
import CurrencyInputController from './controllers/CurrencyInputController';
import DateTimePickerController from './controllers/DateTimePickerController';
import InputController from './controllers/InputController';
import { useToast } from './Toast';
import { TextMuted, TextPrimary, TextSecondary } from './Typography';
import UserAvatar from './UserAvatar';

interface SplitFormData {
  totalAmount: number;
  description: string;
  category: string;
  date: Date;
}

interface SplitFormProps {
  appUserId: number;
}

export default function SplitForm({ appUserId }: SplitFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<
    number[]
  >([]);
  const [includePayerShare, setIncludePayerShare] = useState(true);

  const colors = useThemeColors();
  const { currency } = useCurrency();
  const { showToast } = useToast();

  const { control, handleSubmit, watch, setValue } = useForm<SplitFormData>({
    defaultValues: {
      totalAmount: 0,
      description: '',
      date: new Date(),
      category: 'general',
    },
  });

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const allUsers = await getAllUsers(50);
      setUsers(allUsers.filter((user) => user.id !== appUserId));
    } catch (error) {
      logger.error('Error fetching users:', error);
    } finally {
      setLoadingUsers(false);
    }
  }, [appUserId]);

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [loadUsers]),
  );

  const toggleParticipant = useCallback((userId: number) => {
    setSelectedParticipantIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  }, []);

  const totalAmount = watch('totalAmount');

  const shares = useMemo(() => {
    if (selectedParticipantIds.length === 0 || !(totalAmount > 0)) {
      return null;
    }
    return computeSplitShares(
      totalAmount,
      selectedParticipantIds.length,
      includePayerShare,
    );
  }, [totalAmount, selectedParticipantIds.length, includePayerShare]);

  const sharesVary = shares
    ? shares.some((share) => share !== shares[0])
    : false;

  const onSubmit = async (data: SplitFormData) => {
    if (selectedParticipantIds.length === 0) {
      showToast('Select at least one person to split with', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createSplitDues({
        paidByUserId: appUserId,
        participantIds: selectedParticipantIds,
        totalAmount: data.totalAmount,
        includePayerShare,
        description: data.description || undefined,
        category: data.category,
        createdAt: data.date,
      });

      if (result) {
        showToast('Bill split successfully!', 'success');
        router.back();
      } else {
        showToast('Failed to split bill. Please try again.', 'error');
      }
    } catch (error) {
      logger.error('Error splitting bill:', error);
      showToast(
        error instanceof Error ? error.message : 'Failed to split bill',
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      className="h-full p-4"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      <CurrencyInputController
        label="Total Amount"
        name="totalAmount"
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

      {shares && (
        <TextSecondary className="-mt-2 mb-4 text-sm">
          {sharesVary ? 'Each owes ~' : 'Each owes '}
          {currency.symbol}
          {formatAmount(shares[0])}
        </TextSecondary>
      )}

      <View className="mb-4">
        <TextPrimary className="mb-1 text-base font-bold">
          Split with
        </TextPrimary>
        {loadingUsers && users.length === 0 ? (
          <TextMuted className="text-sm">Loading people...</TextMuted>
        ) : users.length === 0 ? (
          <TextMuted className="text-sm">No other people found</TextMuted>
        ) : (
          <View className="flex-row flex-wrap">
            {users.map((user) => {
              const isSelected = selectedParticipantIds.includes(user.id);
              return (
                <Pressable
                  key={user.id}
                  className="mb-2 mr-2 flex-row items-center rounded-full border py-1.5 pl-1.5 pr-3"
                  style={{
                    backgroundColor: isSelected
                      ? colors.textLink + '20'
                      : colors.listItemBackground,
                    borderColor: isSelected
                      ? colors.textLink
                      : colors.listItemBorder,
                  }}
                  onPress={() => toggleParticipant(user.id)}
                >
                  <UserAvatar
                    name={user.name}
                    size={24}
                    style={{ marginRight: 6 }}
                  />
                  <TextPrimary
                    className="text-sm font-medium"
                    style={{
                      color: isSelected ? colors.textLink : colors.textPrimary,
                    }}
                  >
                    {user.name}
                  </TextPrimary>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <Pressable
        className="mb-4 flex-row items-center justify-between rounded-lg border px-4 py-3"
        style={{
          borderColor: colors.listItemBorder,
          backgroundColor: colors.listItemBackground,
        }}
        onPress={() => setIncludePayerShare((prev) => !prev)}
      >
        <View className="mr-2 flex-1">
          <TextPrimary className="text-base font-medium">
            Include my share
          </TextPrimary>
          <TextMuted className="text-sm">
            Your portion is split too, but no due is created for it
          </TextMuted>
        </View>
        <Ionicons
          name={includePayerShare ? 'checkbox' : 'square-outline'}
          size={24}
          color={includePayerShare ? colors.textLink : colors.textMuted}
        />
      </Pressable>

      <View className="mb-4">
        <TextSecondary className="mb-2 text-sm font-medium">
          Category
        </TextSecondary>
        <CategoryPicker
          selectedCategory={watch('category')}
          onSelect={(cat) => setValue('category', cat)}
        />
      </View>

      <InputController
        label="Description (Optional)"
        name="description"
        control={control}
        placeholder="What is this bill for?"
        multiline
        numberOfLines={3}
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
        title={isSubmitting ? 'Splitting Bill...' : 'Split Bill'}
        variant="primary"
        fullWidth
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      />
    </ScrollView>
  );
}
