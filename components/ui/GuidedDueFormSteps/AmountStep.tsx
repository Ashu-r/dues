import { useCurrency } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import React, { useMemo } from 'react';
import { H1, TextPrimary, TextSecondary } from '../Typography';

interface AmountStepProps {
  amount: string;
}

export default function AmountStep({ amount }: AmountStepProps) {
  const colors = useThemeColors();
  const { currency } = useCurrency();

  const formattedAmount = useMemo(() => {
    if (amount === '0') return '0';
    const parts = amount.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }, [amount]);

  return (
    <View className="p-4">
      <TextSecondary className="mb-4 text-center text-lg">
        How much?
      </TextSecondary>

      <View className="my-6 items-center">
        <View className="flex-row items-center justify-center">
          <TextPrimary
            className="mr-1 text-5xl font-bold"
            style={{ color: colors.textPrimary }}
          >
            {currency.symbol}
          </TextPrimary>
          <H1
            className="text-5xl font-bold"
            style={{ color: colors.textPrimary }}
          >
            {formattedAmount}
          </H1>
        </View>
      </View>
    </View>
  );
}
