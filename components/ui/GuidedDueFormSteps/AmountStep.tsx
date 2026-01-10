import { useCurrency } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import React, { useMemo } from 'react';
import NumericKeypad from '../NumericKeypad';
import { H1, TextPrimary, TextSecondary } from '../Typography';

interface AmountStepProps {
  amount: string;
  onAmountChange: (amount: string) => void;
  onDigitPress: (digit: string) => void;
  onBackspace: () => void;
  onDecimalPress: () => void;
}

export default function AmountStep({
  amount,
  onDigitPress,
  onBackspace,
  onDecimalPress,
}: AmountStepProps) {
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
        <View className="flex-row items-baseline">
          <TextPrimary className="text-2xl font-medium opacity-60">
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

      <NumericKeypad
        onDigitPress={onDigitPress}
        onBackspace={onBackspace}
        onDecimalPress={onDecimalPress}
      />
    </View>
  );
}
