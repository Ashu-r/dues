import { Text, View } from '@/components/Themed';
import React from 'react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

const EmptyState = ({
  title = 'No items',
  message,
  icon,
  action,
}: EmptyStateProps) => {
  return (
    <View className="flex-1 items-center justify-center px-4 py-8">
      {icon && <View className="mb-4 bg-transparent">{icon}</View>}

      <Text className="mb-2 text-center text-lg font-semibold text-gray-800">
        {title}
      </Text>

      {message && (
        <Text className="mb-4 text-center leading-6 text-gray-600">
          {message}
        </Text>
      )}

      {action && <View className="bg-transparent">{action}</View>}
    </View>
  );
};

export default EmptyState;
