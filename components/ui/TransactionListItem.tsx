import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { getCategory } from '@/constants/Categories';
import { useTranslation } from '@/hooks/useTranslation';
import { deleteDue, Transaction } from '@/utils/data/dues';
import { CURRENT_USER_ID } from '@/utils/data/user';
import { formatTransactionDate } from '@/utils/formatDate';
import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import BalanceDisplay from './BalanceDisplay';
import { ConfirmationDialog } from './ConfirmationDialog';
import { useToast } from './Toast';
import { TextMuted, TextPrimary, TextSecondary } from './Typography';

interface TransactionListItemProps {
  transaction: Transaction;
  payerName?: string;
  receiverName?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  onDataChange?: () => void;
  isExpanded?: boolean;
  onToggle?: () => void;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({
  transaction,
  payerName: propPayerName,
  receiverName: propReceiverName,
  style,
  onDataChange,
  isExpanded: propIsExpanded,
  onToggle,
}) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { id, amount, description, createdAt, payer, receiver, category } =
    transaction;

  const [internalExpanded, setInternalExpanded] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Use prop if controlled, otherwise internal state
  const isExpanded =
    onToggle && propIsExpanded !== undefined
      ? propIsExpanded
      : internalExpanded;

  const toggleExpand = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalExpanded(!internalExpanded);
    }
  };

  const dateTime = createdAt ? formatTransactionDate(createdAt) : '';

  const displayPayerName =
    payer === CURRENT_USER_ID
      ? 'You'
      : propPayerName ||
        (typeof payer === 'number' ? `User ${payer}` : 'Unknown');

  const displayReceiverName =
    receiver === CURRENT_USER_ID
      ? 'You'
      : propReceiverName ||
        (typeof receiver === 'number' ? `User ${receiver}` : 'Unknown');

  const isPayerMe = payer === CURRENT_USER_ID;

  // Title: "What" (Description)
  const hasDesc = !!description && description !== '-';
  const mainTitle = hasDesc ? description : 'Payment';

  // Subtitle: "Who" + Date
  const counterpartyText = isPayerMe
    ? `To ${displayReceiverName}`
    : `From ${displayPayerName}`;

  // Icon Logic
  const categoryItem = category
    ? getCategory(category)
    : getCategory('general');
  const iconBgClass = isPayerMe
    ? 'bg-red-50 dark:bg-red-900/20'
    : 'bg-green-50 dark:bg-green-900/20';

  const menuStyle = useAnimatedStyle(() => {
    return {
      height: withTiming(isExpanded ? 56 : 0),
      opacity: withTiming(isExpanded ? 1 : 0),
    };
  }, [isExpanded]);

  const iconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: withSpring(isExpanded ? '180deg' : '0deg') }],
    };
  }, [isExpanded]);

  const handleEdit = () => {
    router.push(`/add?type=due&editId=${id}`);
    if (!onToggle) {
      setInternalExpanded(false);
    }
  };

  const handleDelete = async () => {
    try {
      const success = await deleteDue(id);
      if (success) {
        showToast(t('toast.transactionDeleted') || 'Deleted', 'success');
        if (onDataChange) {
          onDataChange();
        }
      } else {
        showToast(t('toast.transactionDeletionFailed') || 'Failed', 'error');
      }
    } catch {
      showToast('Error deleting transaction', 'error');
    } finally {
      setShowDeleteDialog(false);
    }
  };

  return (
    <View
      className="mx-3 my-1.5 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
      style={style}
    >
      <Pressable
        onPress={toggleExpand}
        className="flex-row items-center p-4"
        android_ripple={{ color: 'rgba(0,0,0,0.05)' }}
      >
        {/* Category Icon */}
        <View
          className={`mr-3 h-12 w-12 items-center justify-center rounded-full ${iconBgClass}`}
        >
          <TextPrimary className="text-xl">{categoryItem.icon}</TextPrimary>
        </View>

        {/* Middle Content */}
        <View className="flex-1 justify-center space-y-0.5">
          <TextPrimary className="text-base font-semibold" numberOfLines={1}>
            {mainTitle}
          </TextPrimary>
          <View className="flex-row items-center">
            <TextSecondary className="text-xs" numberOfLines={1}>
              {counterpartyText}
            </TextSecondary>
            <TextMuted className="mx-1 text-[10px]">•</TextMuted>
            <TextMuted className="text-xs">{dateTime}</TextMuted>
          </View>
        </View>

        {/* Right Content */}
        <View className="items-end space-y-1">
          <View className="flex-row items-center">
            <BalanceDisplay
              amount={amount}
              isPositive={!isPayerMe}
              size="medium"
            />
            <View className="ml-3 rounded-full bg-gray-50 p-1.5 dark:bg-gray-800">
              <Animated.View style={iconStyle}>
                <Feather
                  name="chevron-down"
                  size={16}
                  color={colors.textMuted}
                />
              </Animated.View>
            </View>
          </View>
        </View>
      </Pressable>

      {/* Expanded Actions */}
      <Animated.View
        style={[
          menuStyle,
          { overflow: 'hidden' }, // Ensure content is clipped during animation
        ]}
      >
        <View className="h-full flex-row border-t border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/50">
          <Pressable
            onPress={handleEdit}
            className="flex-1 flex-row items-center justify-center active:bg-gray-200 dark:active:bg-gray-700"
          >
            <Feather name="edit-2" size={16} color={colors.text} />
            <TextPrimary className="ml-2 font-medium">
              {t('common.edit')}
            </TextPrimary>
          </Pressable>
          <View className="w-[1px] bg-gray-200 dark:bg-gray-700" />
          <Pressable
            onPress={() => setShowDeleteDialog(true)}
            className="flex-1 flex-row items-center justify-center active:bg-red-100 dark:active:bg-red-900/30"
          >
            <Feather name="trash-2" size={16} color={colors.balanceNegative} />
            <TextPrimary
              className="ml-2 font-medium"
              style={{ color: colors.balanceNegative }}
            >
              {t('common.delete')}
            </TextPrimary>
          </Pressable>
        </View>
      </Animated.View>

      <ConfirmationDialog
        visible={showDeleteDialog}
        title={t('dialog.deleteTransactionTitle') || 'Delete Transaction'}
        message={
          t('dialog.deleteTransactionMessage') ||
          'Are you sure you want to delete this transaction?'
        }
        confirmText={t('common.delete')}
        cancelText={t('common.cancel')}
        onConfirm={handleDelete}
        onClose={() => setShowDeleteDialog(false)}
        variant="destructive"
      />
    </View>
  );
};

export default TransactionListItem;
