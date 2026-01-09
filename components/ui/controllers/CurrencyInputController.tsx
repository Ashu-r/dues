import { useCurrency } from '@/components/SettingsContext';
import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { formatAmount, parseAmount } from '@/utils/data/dues';
import { styled } from 'nativewind';
import React, { forwardRef, useCallback, useState } from 'react';
import {
  FieldValues,
  UseControllerProps,
  useController,
} from 'react-hook-form';
import { TextInput, TextInputProps } from 'react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTextInput = styled(TextInput);

interface CurrencyInputControllerProps<T extends FieldValues>
  extends
    UseControllerProps<T>,
    Omit<TextInputProps, 'onChangeText' | 'onBlur' | 'value' | 'defaultValue'> {
  label?: string;
}

function CurrencyInputControllerInner<T extends FieldValues>(
  {
    name,
    control,
    rules,
    defaultValue,
    label,
    ...props
  }: CurrencyInputControllerProps<T>,
  ref: React.ForwardedRef<TextInput>,
): React.ReactElement {
  const colors = useThemeColors();
  const { currency } = useCurrency();
  const [displayValue, setDisplayValue] = useState('');

  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules: {
      ...rules,
      validate: {
        positive: (value) => {
          const numValue =
            typeof value === 'string' ? parseFloat(value) : value;
          return numValue > 0 || 'Amount must be greater than 0';
        },
        ...rules?.validate,
      },
    },
    defaultValue: defaultValue as T[typeof name],
  });

  const handleTextChange = useCallback(
    (text: string) => {
      setIsFocused(true);
      // Allow user to type freely, only remove currency symbol and invalid chars
      const cleanText = text.replace(/[^\d.]/g, '');

      // Prevent multiple decimal points, but do not limit decimals while typing
      const parts = cleanText.split('.');
      const freeText =
        parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleanText;

      setDisplayValue(freeText);

      // Do not format or limit decimals here, just update form value
      const numericValue = freeText ? parseAmount(freeText) : '';
      field.onChange(numericValue);
    },
    [field],
  );

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    field.onBlur();

    // Format the display value when user leaves the field
    if (displayValue && !isNaN(parseFloat(displayValue))) {
      const formatted = formatAmount(parseAmount(displayValue));
      setDisplayValue(formatted);
    }
  }, [field, displayValue]);

  // Track focus state to avoid overwriting user input while typing
  const [isFocused, setIsFocused] = useState(false);

  // Initialize display value from field value only if not focused
  React.useEffect(() => {
    if (!isFocused && field.value && typeof field.value === 'number') {
      setDisplayValue(formatAmount(field.value));
    }
  }, [field.value, isFocused]);

  return (
    <StyledView className="mb-4">
      {label && (
        <StyledText className="mb-1 text-base font-bold">{label}</StyledText>
      )}
      <View
        className="flex-row items-center rounded-md border"
        style={{
          borderColor: error ? colors.balanceNegative : colors.listItemBorder,
        }}
      >
        <View
          className="px-3 py-2"
          style={{
            backgroundColor: colors.listItemBorder,
          }}
        >
          <StyledText
            className="text-base font-semibold"
            style={{ color: colors.textPrimary }}
          >
            {currency.symbol}
          </StyledText>
        </View>

        <StyledTextInput
          ref={ref}
          className="flex-1 rounded-r-md"
          style={{
            backgroundColor: colors.listItemBackground,
            color: colors.textPrimary,
          }}
          placeholderTextColor={colors.textMuted}
          onChangeText={handleTextChange}
          onBlur={handleBlur}
          value={displayValue}
          placeholder="0.00"
          keyboardType="decimal-pad"
          {...props}
        />
      </View>
      {error && (
        <StyledText
          className="mt-1 text-sm"
          style={{ color: colors.balanceNegative }}
        >
          {error.message}
        </StyledText>
      )}
    </StyledView>
  );
}

const CurrencyInputController = forwardRef(CurrencyInputControllerInner) as <
  T extends FieldValues,
>(
  props: CurrencyInputControllerProps<T> & {
    ref?: React.ForwardedRef<TextInput>;
  },
) => React.ReactElement;

export default CurrencyInputController;
