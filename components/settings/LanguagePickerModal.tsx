import { View } from '@/components/Themed';
import { Card } from '@/components/ui';
import { H2, TextSecondary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { SUPPORTED_LANGUAGES, SupportedLocale } from '@/i18n';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView } from 'react-native';

interface LanguagePickerModalProps {
  visible: boolean;
  selectedLanguage: SupportedLocale;
  onSelect: (language: SupportedLocale) => void;
  onClose: () => void;
}

export default function LanguagePickerModal({
  visible,
  selectedLanguage,
  onSelect,
  onClose,
}: LanguagePickerModalProps) {
  const colors = useThemeColors();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.screenBackground }}
      >
        <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <View className="w-16 bg-transparent" />
          <H2>Select Language</H2>
          <Pressable
            onPress={onClose}
            className="w-16 items-end"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <TextSecondary className="text-base font-medium text-blue-500">
              Done
            </TextSecondary>
          </Pressable>
        </View>

        <ScrollView className="flex-1 px-4 py-4">
          <Card margin="none" padding="none" shadow={false}>
            {SUPPORTED_LANGUAGES.map((lang, index) => {
              const isSelected = selectedLanguage === lang.code;
              const isLast = index === SUPPORTED_LANGUAGES.length - 1;

              return (
                <Pressable
                  key={lang.code}
                  className={`flex-row items-center justify-between px-4 py-4 ${!isLast ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}
                  onPress={() => onSelect(lang.code)}
                >
                  <View className="flex-1 bg-transparent">
                    <TextSecondary
                      className="text-lg font-semibold"
                      style={
                        isSelected ? { color: colors.textLink } : undefined
                      }
                    >
                      {lang.nativeName}
                    </TextSecondary>
                    <TextSecondary className="text-sm">
                      {lang.name}
                    </TextSecondary>
                  </View>
                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={colors.textLink}
                    />
                  )}
                </Pressable>
              );
            })}
          </Card>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
