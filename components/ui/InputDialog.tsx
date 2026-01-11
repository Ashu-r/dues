import { Text, View } from '@/components/Themed';
import Button from '@/components/ui/Button';
import { TextPrimary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  TextInput,
  TouchableOpacity,
} from 'react-native';

interface InputDialogProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (value: string) => void;
  title: string;
  initialValue?: string;
  placeholder?: string;
  inputLabel?: string;
}

export function InputDialog({
  visible,
  onClose,
  onConfirm,
  title,
  initialValue = '',
  placeholder = '',
  inputLabel,
}: InputDialogProps) {
  const colors = useThemeColors();
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (visible) {
      setValue(initialValue);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [visible, initialValue]);

  const handleConfirm = () => {
    const trimmed = value.trim();
    if (trimmed) {
      onConfirm(trimmed);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <Pressable
          onPress={onClose}
          className="flex-1 items-center justify-center p-6"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View
              className="w-80 rounded-2xl p-6"
              style={{
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
            >
              {/* Title */}
              <TextPrimary className="mb-4 text-center text-xl font-semibold">
                {title}
              </TextPrimary>

              {/* Input Label */}
              {inputLabel && (
                <Text
                  className="mb-2 text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  {inputLabel}
                </Text>
              )}

              {/* Input Field */}
              <TextInput
                ref={inputRef}
                value={value}
                onChangeText={setValue}
                placeholder={placeholder}
                placeholderTextColor={colors.textMuted}
                onSubmitEditing={handleConfirm}
                returnKeyType="done"
                className="mb-6 rounded-xl px-4 py-3"
                style={{
                  backgroundColor: colors.cardBackground,
                  color: colors.text,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  fontSize: 16,
                }}
              />

              {/* Actions */}
              <View className="flex-row space-x-3">
                <View className="flex-1">
                  <Button
                    title="Cancel"
                    variant="secondary"
                    fullWidth
                    onPress={onClose}
                  />
                </View>
                <View className="flex-1">
                  <Button
                    title="Confirm"
                    variant="primary"
                    fullWidth
                    onPress={handleConfirm}
                    disabled={!value.trim()}
                  />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
