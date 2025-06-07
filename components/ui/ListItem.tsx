import { Text, View } from '@/components/Themed';
import React from 'react';
import { Pressable, PressableProps } from 'react-native';

interface ListItemProps extends PressableProps {
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
  leftElement?: React.ReactNode;
  showChevron?: boolean;
}

const ListItem = ({
  title,
  subtitle,
  rightElement,
  leftElement,
  showChevron = false,
  className,
  ...props
}: ListItemProps) => {
  return (
    <Pressable
      className={`border-b border-gray-100 px-4 py-3 ${className || ''}`}
      android_ripple={{ color: 'rgba(0, 0, 0, 0.1)' }}
      {...props}
    >
      <View className="flex-row items-center bg-transparent">
        {leftElement && (
          <View className="mr-3 bg-transparent">{leftElement}</View>
        )}

        <View className="flex-1 bg-transparent">
          <Text className="text-base font-medium">{title}</Text>
          {subtitle && (
            <Text className="mt-1 text-sm text-gray-600">{subtitle}</Text>
          )}
        </View>

        {rightElement && (
          <View className="ml-3 bg-transparent">{rightElement}</View>
        )}

        {showChevron && (
          <View className="ml-2 bg-transparent">
            <Text className="text-gray-400">›</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

export default ListItem;
