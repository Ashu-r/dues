import { Text, View } from '@/components/Themed';
import React, { ReactNode } from 'react';
import { Pressable, PressableProps } from 'react-native';

interface ButtonProps extends PressableProps {
  title: string | ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  textColor?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const Button = ({
  title,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  textColor = '#fff',
  leftIcon,
  rightIcon,
  className,
  ...props
}: ButtonProps) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-blue-500';
      case 'secondary':
        return 'bg-gray-500';
      case 'success':
        return 'bg-green-500';
      case 'danger':
        return 'bg-red-500';
      case 'warning':
        return 'bg-orange-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return 'py-2 px-3';
      case 'medium':
        return 'py-3 px-4';
      case 'large':
        return 'py-4 px-6';
      default:
        return 'py-3 px-4';
    }
  };

  const getTextSizeStyles = () => {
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

  const baseStyles = 'rounded-lg items-center justify-center';
  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();
  const widthStyles = fullWidth ? 'w-full' : '';

  const combinedClassName =
    `${baseStyles} ${variantStyles} ${sizeStyles} ${widthStyles} ${className || ''}`.trim();

  const hasIcon = leftIcon || rightIcon;

  const titleContent =
    typeof title === 'string' ? (
      <Text
        className={`text-center font-semibold ${getTextSizeStyles()}`}
        style={{ color: textColor }}
      >
        {title}
      </Text>
    ) : (
      title
    );

  return (
    <Pressable
      className={combinedClassName}
      android_ripple={{ color: 'rgba(255, 255, 255, 0.2)' }}
      {...props}
    >
      {hasIcon ? (
        <View className="flex-row items-center gap-2 bg-transparent">
          {leftIcon}
          {titleContent}
          {rightIcon}
        </View>
      ) : (
        titleContent
      )}
    </Pressable>
  );
};

export default Button;
