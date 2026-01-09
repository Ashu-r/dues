import { Text, View } from '@/components/Themed';
import { useThemeColors } from '@/components/useThemeColor';
import { styled } from 'nativewind';
import React, { forwardRef } from 'react';
import {
  FieldValues,
  UseControllerProps,
  useController,
} from 'react-hook-form';
import { TextInput, TextInputProps } from 'react-native';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTextInput = styled(TextInput);

interface InputControllerProps<T extends FieldValues>
  extends
    UseControllerProps<T>,
    Omit<TextInputProps, 'onChangeText' | 'onBlur' | 'value' | 'defaultValue'> {
  label?: string;
}

function InputControllerInner<T extends FieldValues>(
  {
    name,
    control,
    rules,
    defaultValue,
    label,
    ...props
  }: InputControllerProps<T>,
  ref: React.ForwardedRef<TextInput>,
): React.ReactElement {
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

  return (
    <StyledView className="mb-4">
      {label && (
        <StyledText className="mb-1 text-base font-bold">{label}</StyledText>
      )}
      <StyledTextInput
        ref={ref}
        className="rounded-md border p-2 text-base"
        style={{
          borderColor: error ? colors.balanceNegative : colors.listItemBorder,
          backgroundColor: colors.listItemBackground,
          color: colors.textPrimary,
        }}
        placeholderTextColor={colors.textMuted}
        onChangeText={field.onChange}
        onBlur={field.onBlur}
        value={field.value as string}
        {...props}
      />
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

const InputController = forwardRef(InputControllerInner) as <
  T extends FieldValues,
>(
  props: InputControllerProps<T> & { ref?: React.ForwardedRef<TextInput> },
) => React.ReactElement;

export default InputController;
