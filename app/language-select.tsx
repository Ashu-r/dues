import { useLanguage } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import { Button, Card } from '@/components/ui';
import { H1, TextSecondary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { SUPPORTED_LANGUAGES, SupportedLocale, i18n } from '@/i18n';
import { LanguageCode } from '@/utils/settings';
import { Ionicons } from '@expo/vector-icons';
import { getLocales } from 'expo-localization';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function getDeviceLanguage(): SupportedLocale {
  const deviceLocales = getLocales();
  if (deviceLocales.length > 0) {
    const deviceLang = deviceLocales[0].languageCode;
    // Check if device language is one of our supported languages
    const supportedCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
    if (deviceLang && supportedCodes.includes(deviceLang as SupportedLocale)) {
      return deviceLang as SupportedLocale;
    }
  }
  return 'en'; // Default to English
}

export default function LanguageSelectScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { setLanguage } = useLanguage();

  // Detect device language and use it as initial selection
  const deviceLanguage = useMemo(() => getDeviceLanguage(), []);
  const [selectedLanguage, setSelectedLanguage] =
    useState<SupportedLocale>(deviceLanguage);

  // Set i18n locale to device language immediately for preview
  i18n.locale = selectedLanguage;

  const handleContinue = async () => {
    await setLanguage(selectedLanguage as LanguageCode);
    router.replace('/(drawer)/(tabs)');
  };

  const handleLanguageChange = (code: SupportedLocale) => {
    setSelectedLanguage(code);
    i18n.locale = code;
  };

  const t = (key: string) => i18n.t(key);

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.screenBackground }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 24,
          paddingTop: 24 + insets.top,
          paddingBottom: 24 + insets.bottom,
        }}
      >
        <View className="mb-8 items-center bg-transparent">
          <View
            className="mb-4 rounded-full p-4"
            style={{ backgroundColor: colors.textLink + '20' }}
          >
            <Ionicons name="language" size={48} color={colors.textLink} />
          </View>
          <H1 className="mb-2 text-center">{t('languageSelect.title')}</H1>
          <TextSecondary className="text-center">
            {t('languageSelect.subtitle')}
          </TextSecondary>
        </View>

        <Card margin="none" padding="none" shadow={false}>
          {SUPPORTED_LANGUAGES.map((lang, index) => {
            const isSelected = selectedLanguage === lang.code;
            const isLast = index === SUPPORTED_LANGUAGES.length - 1;

            return (
              <Pressable
                key={lang.code}
                className={`flex-row items-center justify-between px-4 py-4 ${!isLast ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}
                style={{
                  backgroundColor: isSelected
                    ? colors.textLink + '10'
                    : 'transparent',
                }}
                onPress={() => handleLanguageChange(lang.code)}
              >
                <View className="flex-1 bg-transparent">
                  <TextSecondary
                    className="text-lg font-semibold"
                    style={isSelected ? { color: colors.textLink } : undefined}
                  >
                    {lang.nativeName}
                  </TextSecondary>
                  <TextSecondary className="text-sm">{lang.name}</TextSecondary>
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

        <View className="mt-8 bg-transparent">
          <Button
            title={t('languageSelect.continue')}
            variant="primary"
            fullWidth
            onPress={handleContinue}
          />
        </View>
      </ScrollView>
    </View>
  );
}
