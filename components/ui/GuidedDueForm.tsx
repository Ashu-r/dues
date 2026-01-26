import { useCurrency } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { CATEGORIES, CategoryId } from '@/constants/Categories';
import { addDueWithValidation, parseAmount } from '@/utils/data/dues';
import { getUser, User } from '@/utils/data/user';
import logger from '@/utils/logger';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import Button from './Button';
import {
  AccordionItem,
  AmountStep,
  DateStep,
  DescriptionStep,
  TypeCategoryStep,
} from './GuidedDueFormSteps';
import NumericKeypad from './NumericKeypad';
import { useToast } from './Toast';

type TransactionType = 'paid' | 'received';

type FormStep = 'amount' | 'typeCategory' | 'description' | 'date';

const STEPS: FormStep[] = ['amount', 'typeCategory', 'description', 'date'];

interface GuidedDueFormProps {
  appUserId: number;
  preFilledOtherUserId?: number;
}

export default function GuidedDueForm({
  appUserId,
  preFilledOtherUserId,
}: GuidedDueFormProps) {
  const colors = useThemeColors();
  const { currency } = useCurrency();
  const { showToast } = useToast();
  const { userId } = useLocalSearchParams();
  const scrollViewRef = useRef<ScrollView>(null);

  // Form state
  const [activeStep, setActiveStep] = useState<FormStep>('amount');
  const [completedSteps, setCompletedSteps] = useState<Set<FormStep>>(
    new Set(),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paidToUser, setPaidToUser] = useState<User | null>(null);

  // Form data
  const [amount, setAmount] = useState('0');
  const [transactionType, setTransactionType] =
    useState<TransactionType>('paid');
  const [category, setCategory] = useState<CategoryId>('general');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());

  // Parse amount as a normal decimal value
  const numericAmount = useMemo(() => {
    const val = parseAmount(amount);
    return isNaN(val) ? 0 : val;
  }, [amount]);

  const formattedAmount = useMemo(() => {
    if (amount === '0') return '0';
    const parts = amount.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }, [amount]);

  // Load user data
  const loadData = useCallback(async () => {
    if (userId) {
      const userData = await getUser(parseInt(userId as string));
      setPaidToUser(userData);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  // Keypad handlers
  const handleDigitPress = useCallback((digit: string) => {
    setAmount((prev) => {
      if (prev === '0') return digit;
      const parts = prev.split('.');
      if (parts[1] && parts[1].length >= 2) return prev;
      if (prev.length >= 10) return prev;
      return prev + digit;
    });
  }, []);

  const handleBackspace = useCallback(() => {
    setAmount((prev) => {
      if (prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  }, []);

  const handleDecimalPress = useCallback(() => {
    setAmount((prev) => {
      if (prev.includes('.')) return prev;
      return prev + '.';
    });
  }, []);

  // Step handlers
  const markStepComplete = useCallback((step: FormStep) => {
    setCompletedSteps((prev) => new Set(prev).add(step));
  }, []);

  const scrollToTop = useCallback(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const handleAmountComplete = useCallback(() => {
    if (numericAmount > 0) {
      markStepComplete('amount');
      setActiveStep('typeCategory');
      scrollToTop();
    }
  }, [numericAmount, markStepComplete, scrollToTop]);

  const handleTypeSelect = useCallback((type: TransactionType) => {
    setTransactionType(type);
  }, []);

  const handleCategorySelect = useCallback((cat: CategoryId) => {
    setCategory(cat);
  }, []);

  const handleTypeCategoryComplete = useCallback(() => {
    markStepComplete('typeCategory');
    setActiveStep('description');
  }, [markStepComplete]);

  const handleDescriptionComplete = useCallback(() => {
    Keyboard.dismiss();
    markStepComplete('description');
    setActiveStep('date');
  }, [markStepComplete]);

  const handleDateChange = useCallback(
    (newDate: Date) => {
      setDate(newDate);
      markStepComplete('date');
    },
    [markStepComplete],
  );

  // Submit handler
  const handleFormSubmit = useCallback(async () => {
    Keyboard.dismiss();
    if (numericAmount <= 0) {
      showToast('Amount must be greater than 0', 'error');
      setActiveStep('amount');
      return;
    }

    setIsSubmitting(true);
    try {
      const otherUserId = preFilledOtherUserId || parseInt(userId as string);
      const payer = transactionType === 'paid' ? appUserId : otherUserId;
      const receiver = transactionType === 'paid' ? otherUserId : appUserId;

      const result = await addDueWithValidation(
        payer,
        receiver,
        numericAmount,
        description || undefined,
        category,
        date,
      );

      if (result) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        showToast('Transaction created successfully', 'success');
        router.back();
      } else {
        showToast('Failed to create transaction', 'error');
      }
    } catch (error) {
      logger.error('Error creating transaction:', error);
      showToast(
        error instanceof Error ? error.message : 'Failed to save transaction',
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    numericAmount,
    showToast,
    preFilledOtherUserId,
    userId,
    transactionType,
    appUserId,
    description,
    category,
    date,
  ]);

  // Can save validation
  const canSave = numericAmount > 0;

  // Step summaries
  const getStepSummary = useCallback(
    (step: FormStep): string => {
      switch (step) {
        case 'amount':
          return `${currency.symbol}${formattedAmount}`;
        case 'typeCategory': {
          const typeName =
            transactionType === 'paid'
              ? `Paid to ${paidToUser?.name || 'User'}`
              : `Received from ${paidToUser?.name || 'User'}`;
          const cat = CATEGORIES.find((c) => c.id === category);
          return `${typeName} • ${cat?.icon} ${cat?.label}`;
        }
        case 'description':
          return description || 'No description';
        case 'date':
          return date.toLocaleDateString();
        default:
          return '';
      }
    },
    [
      currency,
      formattedAmount,
      transactionType,
      paidToUser,
      category,
      description,
      date,
    ],
  );

  // Get current step index
  const activeStepIndex = STEPS.indexOf(activeStep);

  // Determine which steps to show: previous completed step + current step
  const shouldShowStep = useCallback(
    (step: FormStep): boolean => {
      const stepIndex = STEPS.indexOf(step);
      // Show current active step
      if (step === activeStep) return true;
      // Show the step right before active step (if completed)
      if (stepIndex === activeStepIndex - 1 && completedSteps.has(step))
        return true;
      return false;
    },
    [activeStep, activeStepIndex, completedSteps],
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          ref={scrollViewRef}
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: 16,
            flexGrow: 1,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Amount Step */}
          {shouldShowStep('amount') && (
            <AccordionItem
              title="Amount"
              isActive={activeStep === 'amount'}
              isCompleted={completedSteps.has('amount')}
              summary={
                completedSteps.has('amount')
                  ? getStepSummary('amount')
                  : undefined
              }
              onPress={() => setActiveStep('amount')}
            >
              <AmountStep amount={amount} />
            </AccordionItem>
          )}

          {/* Type & Category Step */}
          {shouldShowStep('typeCategory') && (
            <AccordionItem
              title="Type & Category"
              isActive={activeStep === 'typeCategory'}
              isCompleted={completedSteps.has('typeCategory')}
              summary={
                completedSteps.has('typeCategory')
                  ? getStepSummary('typeCategory')
                  : undefined
              }
              onPress={() =>
                completedSteps.has('typeCategory') &&
                setActiveStep('typeCategory')
              }
            >
              <TypeCategoryStep
                type={transactionType}
                otherUser={paidToUser}
                selectedCategory={category}
                onTypeSelect={handleTypeSelect}
                onCategorySelect={handleCategorySelect}
              />
            </AccordionItem>
          )}

          {/* Description Step */}
          {shouldShowStep('description') && (
            <AccordionItem
              title="Description"
              isActive={activeStep === 'description'}
              isCompleted={completedSteps.has('description')}
              summary={
                completedSteps.has('description')
                  ? getStepSummary('description')
                  : undefined
              }
              onPress={() =>
                completedSteps.has('description') &&
                setActiveStep('description')
              }
            >
              <DescriptionStep
                description={description}
                onDescriptionChange={setDescription}
                isActive={activeStep === 'description'}
              />
            </AccordionItem>
          )}

          {/* Date Step */}
          {shouldShowStep('date') && (
            <AccordionItem
              title="Date & Time"
              isActive={activeStep === 'date'}
              isCompleted={completedSteps.has('date')}
              summary={
                completedSteps.has('date') ? getStepSummary('date') : undefined
              }
              onPress={() =>
                completedSteps.has('date') && setActiveStep('date')
              }
            >
              <DateStep
                date={date}
                amount={amount}
                type={transactionType}
                category={category}
                description={description}
                otherUser={paidToUser}
                onDateChange={handleDateChange}
              />
            </AccordionItem>
          )}
        </ScrollView>

        {/* Sticky footer with Continue and Save buttons */}
        <View
          className="px-4 pb-6 pt-4"
          style={{
            backgroundColor: colors.background,
            borderTopWidth: 1,
            borderTopColor: colors.listItemBorder,
          }}
        >
          {activeStep === 'date' ? (
            <Button
              title={isSubmitting ? 'Saving...' : 'Save Transaction'}
              leftIcon={<Ionicons name="save" size={20} color="#fff" />}
              variant="success"
              fullWidth
              onPress={handleFormSubmit}
              disabled={!canSave || isSubmitting}
            />
          ) : (
            <View className="flex-row gap-3">
              <View style={{ flex: 1 }}>
                <Button
                  title={isSubmitting ? '...' : 'Save'}
                  leftIcon={<Ionicons name="save" size={18} color="#fff" />}
                  variant="success"
                  fullWidth
                  onPress={handleFormSubmit}
                  disabled={!canSave || isSubmitting}
                />
              </View>
              <View style={{ flex: 2 }}>
                <Button
                  title="Next"
                  rightIcon={
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  }
                  variant="primary"
                  fullWidth
                  onPress={
                    activeStep === 'amount'
                      ? handleAmountComplete
                      : activeStep === 'typeCategory'
                        ? handleTypeCategoryComplete
                        : handleDescriptionComplete
                  }
                  disabled={activeStep === 'amount' && numericAmount <= 0}
                />
              </View>
            </View>
          )}
        </View>

        {activeStep === 'amount' && (
          <View
            style={{
              backgroundColor: colors.cardBackground,
              paddingBottom: Platform.OS === 'ios' ? 20 : 0,
              borderTopWidth: 1,
              borderTopColor: colors.listItemBorder,
            }}
          >
            <NumericKeypad
              onDigitPress={handleDigitPress}
              onBackspace={handleBackspace}
              onDecimalPress={handleDecimalPress}
            />
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
