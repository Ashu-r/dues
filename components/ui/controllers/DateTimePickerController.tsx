import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { formatTransactionDate } from '@/utils/formatDate';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { styled } from 'nativewind';
import React from 'react';
import {
  FieldValues,
  UseControllerProps,
  useController,
} from 'react-hook-form';
import { Pressable, TextInputProps } from 'react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledPressable = styled(Pressable);

interface DateTimePickerControllerProps<T extends FieldValues>
  extends
    UseControllerProps<T>,
    Omit<TextInputProps, 'onChangeText' | 'onBlur' | 'value' | 'defaultValue'> {
  label?: string;
}

function DateTimePickerController<T extends FieldValues>({
  name,
  control,
  rules,
  defaultValue,
  label,
}: DateTimePickerControllerProps<T>): React.ReactElement {
  const colors = useThemeColors();
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules,
    defaultValue: defaultValue as T[typeof name],
  });

  const openTimePicker = (selectedDate: Date) => {
    DateTimePickerAndroid.open({
      value: selectedDate,
      mode: 'time',
      is24Hour: false,
      onChange: (event, time) => {
        if (event.type === 'set' && time) {
          const finalDateTime = new Date(selectedDate);
          finalDateTime.setHours(time.getHours(), time.getMinutes());
          field.onChange(finalDateTime);
        }
      },
    });
  };

  const openDatePicker = () => {
    DateTimePickerAndroid.open({
      value: field.value || new Date(),
      mode: 'date',
      onChange: (event, date) => {
        if (event.type === 'set' && date) {
          openTimePicker(date);
        }
      },
    });
  };

  const displayValue = field.value
    ? formatTransactionDate(field.value)
    : 'Select date and time';

  return (
    <StyledView className="mb-4">
      {label && (
        <StyledText className="mb-1 text-base font-bold">{label}</StyledText>
      )}
      <StyledPressable
        onPress={openDatePicker}
        className="flex-row items-center justify-between rounded-lg border border-gray-300 px-4 py-3 dark:border-gray-600"
        style={{ backgroundColor: colors.listItemBackground }}
      >
        <StyledText
          className="text-base"
          style={{ color: field.value ? colors.textPrimary : colors.textMuted }}
        >
          {displayValue}
        </StyledText>
        <Ionicons name="calendar-outline" size={20} color={colors.textMuted} />
      </StyledPressable>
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

export default DateTimePickerController;
