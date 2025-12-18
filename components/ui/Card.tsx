import React from 'react';
import { View, ViewProps } from 'react-native';
import { useThemeColors } from '../useThemeColor';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  padding?: 'none' | 'small' | 'medium' | 'large';
  margin?: 'none' | 'small' | 'medium' | 'large';
  shadow?: boolean;
}

const Card = ({
  children,
  padding = 'medium',
  margin = 'medium',
  shadow = true,
  className,
  style,
  ...props
}: CardProps) => {
  const colors = useThemeColors();

  const getPaddingStyles = () => {
    switch (padding) {
      case 'none':
        return '';
      case 'small':
        return 'p-2';
      case 'medium':
        return 'p-4';
      case 'large':
        return 'p-6';
      default:
        return 'p-4';
    }
  };

  const getMarginStyles = () => {
    switch (margin) {
      case 'none':
        return '';
      case 'small':
        return 'my-1';
      case 'medium':
        return 'my-2';
      case 'large':
        return 'my-4';
      default:
        return 'my-2';
    }
  };

  const baseStyles = 'rounded-lg';
  const paddingStyles = getPaddingStyles();
  const marginStyles = getMarginStyles();
  const shadowStyles = shadow ? 'shadow-sm' : '';

  const combinedClassName =
    `${baseStyles} ${paddingStyles} ${marginStyles} ${shadowStyles} ${className || ''}`.trim();

  const cardStyle = [
    {
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    style,
  ];

  return (
    <View className={combinedClassName} style={cardStyle} {...props}>
      {children}
    </View>
  );
};

export default Card;
