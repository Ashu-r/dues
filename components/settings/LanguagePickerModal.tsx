import { View } from '@/components/Themed';
import { Card } from '@/components/ui';
import { H2, TextSecondary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { useTranslation } from '@/hooks/useTranslation';
import { SUPPORTED_LANGUAGES, SupportedLocale } from '@/i18n';
import { Ionicons } from '@expo/vector-icons';
import { getLocales } from 'expo-localization';
import React, { useMemo } from 'react';
import {
  Modal,
  Pressable,
  View as RNView,
  ScrollView,
  Text,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface LanguagePickerModalProps {
  visible: boolean;
  selectedLanguage: SupportedLocale;
  onSelect: (language: SupportedLocale) => void;
  onClose: () => void;
}

function getDeviceLanguage(): SupportedLocale | null {
  const deviceLocales = getLocales();
  if (deviceLocales.length > 0) {
    const deviceLang = deviceLocales[0].languageCode;
    const supportedCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
    if (deviceLang && supportedCodes.includes(deviceLang as SupportedLocale)) {
      return deviceLang as SupportedLocale;
    }
  }
  return null;
}

interface LanguageItemProps {
  lang: (typeof SUPPORTED_LANGUAGES)[0];
  isSelected: boolean;
  isLast: boolean;
  isRecommended?: boolean;
  onSelect: (language: SupportedLocale) => void;
  colors: ReturnType<typeof useThemeColors>;
  t: (key: string) => string;
}

function LanguageItem({
  lang,
  isSelected,
  isLast,
  isRecommended,
  onSelect,
  colors,
  t,
}: LanguageItemProps) {
  return (
    <Pressable
      className={`flex-row items-center justify-between px-4 py-4 ${!isLast ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}
      style={{
        backgroundColor: isSelected ? colors.textLink + '10' : 'transparent',
      }}
      onPress={() => onSelect(lang.code)}
    >
      <View className="flex-1 bg-transparent">
        <View className="flex-row items-center bg-transparent">
          <TextSecondary
            className="text-lg font-semibold"
            style={isSelected ? { color: colors.textLink } : undefined}
          >
            {lang.nativeName}
          </TextSecondary>
          {isRecommended && (
            <View
              className="ml-2 rounded-full px-2 py-0.5"
              style={{ backgroundColor: colors.textLink + '20' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: colors.textLink }}
              >
                {t('currencySelect.recommended')}
              </Text>
            </View>
          )}
        </View>
        <TextSecondary className="text-sm">{lang.name}</TextSecondary>
      </View>
      {isSelected && (
        <Ionicons name="checkmark-circle" size={24} color={colors.textLink} />
      )}
    </Pressable>
  );
}

export default function LanguagePickerModal({
  visible,
  selectedLanguage,
  onSelect,
  onClose,
}: LanguagePickerModalProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const deviceLanguage = useMemo(() => getDeviceLanguage(), []);

  const sortedLanguages = useMemo(() => {
    if (!deviceLanguage) {
      return { recommended: [], others: SUPPORTED_LANGUAGES };
    }
    const recommended = SUPPORTED_LANGUAGES.filter(
      (l) => l.code === deviceLanguage,
    );
    const others = SUPPORTED_LANGUAGES.filter((l) => l.code !== deviceLanguage);
    return { recommended, others };
  }, [deviceLanguage]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <RNView
        style={{
          flex: 1,
          backgroundColor: colors.screenBackground,
          paddingTop: insets.top,
        }}
      >
        <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <View className="w-16 bg-transparent" />
          <H2>{t('languageSelect.title')}</H2>
          <Pressable
            onPress={onClose}
            className="w-16 items-end"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <TextSecondary className="text-base font-medium text-blue-500">
              {t('common.done')}
            </TextSecondary>
          </Pressable>
        </View>

        <ScrollView
          className="flex-1 px-4 py-4"
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        >
          {/* Recommended language section */}
          {sortedLanguages.recommended.length > 0 && (
            <Card margin="none" padding="none" shadow={false}>
              {sortedLanguages.recommended.map((lang, index) => (
                <LanguageItem
                  key={lang.code}
                  lang={lang}
                  isSelected={selectedLanguage === lang.code}
                  isLast={index === sortedLanguages.recommended.length - 1}
                  isRecommended
                  onSelect={onSelect}
                  colors={colors}
                  t={t}
                />
              ))}
            </Card>
          )}

          {/* Other languages section */}
          {sortedLanguages.others.length > 0 && (
            <View
              className="bg-transparent"
              style={{
                marginTop: sortedLanguages.recommended.length > 0 ? 16 : 0,
              }}
            >
              {sortedLanguages.recommended.length > 0 && (
                <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
                  {t('languageSelect.otherLanguages')}
                </TextSecondary>
              )}
              <Card margin="none" padding="none" shadow={false}>
                {sortedLanguages.others.map((lang, index) => (
                  <LanguageItem
                    key={lang.code}
                    lang={lang}
                    isSelected={selectedLanguage === lang.code}
                    isLast={index === sortedLanguages.others.length - 1}
                    onSelect={onSelect}
                    colors={colors}
                    t={t}
                  />
                ))}
              </Card>
            </View>
          )}
        </ScrollView>
      </RNView>
    </Modal>
  );
}
