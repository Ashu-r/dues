import { Text } from '@/components/Themed';
import React from 'react';
import { View, ViewStyle } from 'react-native';

interface UserAvatarProps {
  name?: string | null;
  size?: number;
  style?: ViewStyle;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ name, size = 48, style }) => {
  const initial = name?.charAt(0) || '?';
  return (
    <View
      className="items-center justify-center rounded-full bg-blue-100"
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        ...style,
      }}
    >
      <Text className="text-xl font-bold text-blue-700">{initial}</Text>
    </View>
  );
};

export default UserAvatar;
