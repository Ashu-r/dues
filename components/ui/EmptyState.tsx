import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { TextPrimary, TextSecondary } from './Typography';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  showDefaultIcon?: boolean;
}

const EmptyState = ({
  title = 'No items',
  message,
  icon,
  action,
  showDefaultIcon = true,
}: EmptyStateProps) => {
  const colors = useThemeColors();

  const defaultIcon = showDefaultIcon ? (
    <Feather name="inbox" size={48} color={colors.textMuted} />
  ) : null;

  const displayIcon = icon ?? defaultIcon;

  return (
    <View className="flex-1 items-center justify-center px-4 py-8">
      {displayIcon && (
        <View className="mb-4 bg-transparent">{displayIcon}</View>
      )}

      <TextPrimary className="mb-2 text-center text-lg font-semibold">
        {title}
      </TextPrimary>

      {message && (
        <TextSecondary className="mb-4 text-center leading-6">
          {message}
        </TextSecondary>
      )}

      {action && <View className="bg-transparent">{action}</View>}
    </View>
  );
};

export default EmptyState;
