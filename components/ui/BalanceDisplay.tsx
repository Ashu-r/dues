import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { formatAmount } from '@/utils/data/dues';
import React from 'react';

interface BalanceDisplayProps {
  amount: number;
  label?: string;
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
  const colors = useThemeColors();

  const getColor = () => {
    if (isPositive === undefined) return colors.balanceNeutral;
    return isPositive ? colors.balancePositive : colors.balanceNegative;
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

  const formatCurrencyAmount = (amount: number) => {
    return formatAmount(Math.abs(amount));
  };

  return (
    <View className="bg-transparent">
      {label && (
        <Text style={{ color: colors.textSecondary }} className="mb-1 text-sm">
          {label}
        </Text>
      )}
      <Text
        className={`font-bold ${getTextSize()}`}
        style={{ color: getColor() }}
      >
        {showCurrency && currency}
        {formatCurrencyAmount(amount)}
      </Text>
    </View>
  );
};

export default BalanceDisplay;
