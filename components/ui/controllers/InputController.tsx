import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';
import {
  useController,
  UseControllerProps,
  FieldValues,
} from 'react-hook-form';
import { styled } from 'nativewind';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTextInput = styled(TextInput);

interface InputControllerProps<T extends FieldValues>
  extends UseControllerProps<T>,
    Omit<TextInputProps, 'onChangeText' | 'onBlur' | 'value' | 'defaultValue'> {
  label?: string;
}

function InputController<T extends FieldValues>({
  name,
  control,
  rules,
  defaultValue,
  label,
  ...props
}: InputControllerProps<T>): React.ReactElement {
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
        <StyledText className="text-base font-bold mb-1">{label}</StyledText>
      )}
      <StyledTextInput
        className={`border rounded-md p-2 text-base ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        onChangeText={field.onChange}
        onBlur={field.onBlur}
        value={field.value as string}
        {...props}
      />
      {error && (
        <StyledText className="text-red-500 text-sm mt-1">
          {error.message}
        </StyledText>
      )}
    </StyledView>
  );
}

export default InputController;
