import { View } from '@/components/Themed';
import React from 'react';
import { TextMuted } from './Typography';

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'medium' | 'large';
}

const LoadingState = ({
  message = 'Loading...',
  size = 'medium',
}: LoadingStateProps) => {
  const getContainerStyles = () => {
    switch (size) {
      case 'small':
        return 'py-4';
      case 'medium':
        return 'py-8';
      case 'large':
        return 'flex-1 justify-center';
      default:
        return 'py-8';
    }
  };

  const getTextStyles = () => {
    switch (size) {
      case 'small':
        return 'text-sm';
      case 'medium':
        return 'text-base';
      case 'large':
        return 'text-lg';
      default:
        return 'text-base';
    }
  };

  return (
    <View className={`items-center ${getContainerStyles()}`}>
      <TextMuted className={`${getTextStyles()}`}>{message}</TextMuted>
    </View>
  );
};

export default LoadingState;
