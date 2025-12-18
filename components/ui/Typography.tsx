import React from 'react';
import { Text, TextProps } from 'react-native';

interface ThemedTextProps extends TextProps {
  className?: string;
}

export function TextPrimary({ className, style, ...props }: ThemedTextProps) {
  return (
    <Text
      className={`text-gray-900 dark:text-gray-100 ${className || ''}`}
      style={style}
      {...props}
    />
  );
}

export function TextSecondary({ className, style, ...props }: ThemedTextProps) {
  return (
    <Text
      className={`text-gray-500 dark:text-gray-400 ${className || ''}`}
      style={style}
      {...props}
    />
  );
}

export function TextMuted({ className, style, ...props }: ThemedTextProps) {
  return (
    <Text
      className={`text-gray-400 dark:text-gray-500 ${className || ''}`}
      style={style}
      {...props}
    />
  );
}

export function H1({ className, style, ...props }: ThemedTextProps) {
  return (
    <TextPrimary
      className={`text-2xl font-bold ${className || ''}`}
      style={style}
      {...props}
    />
  );
}

export function H2({ className, style, ...props }: ThemedTextProps) {
  return (
    <TextPrimary
      className={`text-xl font-bold ${className || ''}`}
      style={style}
      {...props}
    />
  );
}

export function TextLink({ className, style, ...props }: ThemedTextProps) {
  return (
    <Text
      className={`text-blue-500 dark:text-blue-400 ${className || ''}`}
      style={style}
      {...props}
    />
  );
}
