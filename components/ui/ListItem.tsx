import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import React from 'react';
import { Pressable, PressableProps } from 'react-native';

interface ListItemProps extends PressableProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  rightElement?: React.ReactNode;
  leftElement?: React.ReactNode;
  showChevron?: boolean;
  onPress?: () => void;
}

const ListItem = ({
  title,
  subtitle,
  rightElement,
  leftElement,
  showChevron = false,
  className,
  onPress,
  ...props
}: ListItemProps) => {
  const colors = useThemeColors();

  return (
    <Pressable
      className={`mx-2 my-1 rounded-lg px-4 py-3 ${className || ''}`}
      style={{
        backgroundColor: colors.listItemBackground,
        borderWidth: 1,
        borderColor: colors.listItemBorder,
      }}
      android_ripple={{ color: colors.listItemRipple }}
      onPress={onPress}
      {...props}
    >
      <View className="flex-row items-center bg-transparent">
        {leftElement && (
          <View className="mr-3 bg-transparent">{leftElement}</View>
        )}

        <View className="flex-1 bg-transparent">
          <Text
            className="text-base font-medium"
            style={{ color: colors.listItemText }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text
              className="mt-1 text-sm"
              style={{ color: colors.listItemSubtext }}
            >
              {subtitle}
            </Text>
          )}
        </View>

        {rightElement && (
          <View className="ml-3 bg-transparent">{rightElement}</View>
        )}

        {showChevron && (
          <View className="ml-2 bg-transparent">
            <Text
              className="text-lg font-light"
              style={{ color: colors.listItemChevron }}
            >
              ›
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

export default ListItem;
