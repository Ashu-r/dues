import { Text, View } from '@/components/Themed';
import React from 'react';

interface BalanceDisplayProps {
  amount: number;
  label: string;
  isPositive?: boolean;
  showCurrency?: boolean;
  currency?: string;
  size?: 'small' | 'medium' | 'large';
}

const BalanceDisplay = ({
  amount,
  label,
  isPositive,
  showCurrency = true,
  currency = '₹',
  size = 'medium',
}: BalanceDisplayProps) => {
  const getColor = () => {
    if (isPositive === undefined) return '#6B7280'; // Gray for neutral
    return isPositive ? '#10B981' : '#EF4444'; // Green for positive, red for negative
  };

  const getTextSize = () => {
    switch (size) {
      case 'small':
        return 'text-sm';
      case 'medium':
        return 'text-base';
      case 'large':
        return 'text-xl';
      default:
        return 'text-base';
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
  };

  return (
    <View className="bg-transparent">
      <Text className="mb-1 text-sm text-gray-600">{label}</Text>
      <Text
        className={`font-bold ${getTextSize()}`}
        style={{ color: getColor() }}
      >
        {showCurrency && currency}
        {formatAmount(amount)}
      </Text>
    </View>
  );
};

export default BalanceDisplay;
