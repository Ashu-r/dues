import { useCurrency, useLanguage } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import { Button, Card } from '@/components/ui';
import { H1, TextSecondary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { SUPPORTED_LANGUAGES, SupportedLocale, i18n } from '@/i18n';
import {
  getDeviceCountryCurrency,
  isDeviceCountryCurrency,
} from '@/utils/countryToCurrency';
import { CURRENCIES, CurrencyConfig, LanguageCode } from '@/utils/settings';
import { Ionicons } from '@expo/vector-icons';
import { getLocales } from 'expo-localization';
import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type SetupStep = 'language' | 'currency';

function getDeviceLanguage(): SupportedLocale {
  const deviceLocales = getLocales();
  if (deviceLocales.length > 0) {
    const deviceLang = deviceLocales[0].languageCode;
    const supportedCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
    if (deviceLang && supportedCodes.includes(deviceLang as SupportedLocale)) {
      return deviceLang as SupportedLocale;
    }
  }
  return 'en';
}

interface SelectionItemProps {
  isSelected: boolean;
  isLast: boolean;
  isRecommended?: boolean;
  onPress: () => void;
  primaryText: string;
  secondaryText: string;
  leftContent?: React.ReactNode;
  colors: ReturnType<typeof useThemeColors>;
}

function SelectionItem({
  isSelected,
  isLast,
  isRecommended,
  onPress,
  primaryText,
  secondaryText,
  leftContent,
  colors,
}: SelectionItemProps) {
  return (
    <Pressable
      className={`flex-row items-center justify-between px-4 py-4 ${!isLast ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}
      style={{
        backgroundColor: isSelected ? colors.textLink + '10' : 'transparent',
      }}
      onPress={onPress}
    >
      {leftContent && (
        <View className="mr-3 bg-transparent">{leftContent}</View>
      )}
      <View className="flex-1 bg-transparent">
        <View className="flex-row items-center bg-transparent">
          <TextSecondary
            className="text-lg font-semibold"
            style={isSelected ? { color: colors.textLink } : undefined}
          >
            {primaryText}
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
                {i18n.t('currencySelect.recommended')}
              </Text>
            </View>
          )}
        </View>
        <TextSecondary className="text-sm">{secondaryText}</TextSecondary>
      </View>
      {isSelected && (
        <Ionicons name="checkmark-circle" size={24} color={colors.textLink} />
      )}
    </Pressable>
  );
}

export default function SetupScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { setLanguage } = useLanguage();
  const { setCurrency } = useCurrency();

  const [step, setStep] = useState<SetupStep>('language');

  // Language state
  const deviceLanguage = useMemo(() => getDeviceLanguage(), []);
  const [selectedLanguage, setSelectedLanguage] =
    useState<SupportedLocale>(deviceLanguage);

  // Currency state
  const deviceCurrency = useMemo(() => getDeviceCountryCurrency(), []);
  const [selectedCurrency, setSelectedCurrency] =
    useState<CurrencyConfig>(deviceCurrency);

  // Sort currencies: recommended first, then others
  const sortedCurrencies = useMemo(() => {
    const recommended = CURRENCIES.filter((c) => isDeviceCountryCurrency(c));
    const others = CURRENCIES.filter((c) => !isDeviceCountryCurrency(c));
    return { recommended, others };
  }, []);

  // Update i18n locale when language changes
  i18n.locale = selectedLanguage;

  const t = useCallback((key: string) => i18n.t(key), []);

  const handleLanguageChange = (code: SupportedLocale) => {
    setSelectedLanguage(code);
    i18n.locale = code;
  };

  const handleCurrencyChange = (currency: CurrencyConfig) => {
    setSelectedCurrency(currency);
  };

  const handleSkip = async () => {
    if (step === 'language') {
      // Skip to currency with device language
      await setLanguage(deviceLanguage as LanguageCode);
      setStep('currency');
    } else {
      // Skip currency selection, use device currency
      await setCurrency(deviceCurrency);
      router.replace('/(drawer)/(tabs)');
    }
  };

  const handleNext = async () => {
    if (step === 'language') {
      await setLanguage(selectedLanguage as LanguageCode);
      setStep('currency');
    } else {
      await setCurrency(selectedCurrency);
      router.replace('/(drawer)/(tabs)');
    }
  };

  const renderLanguageStep = () => (
    <>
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
        {SUPPORTED_LANGUAGES.map((lang, index) => (
          <SelectionItem
            key={lang.code}
            isSelected={selectedLanguage === lang.code}
            isLast={index === SUPPORTED_LANGUAGES.length - 1}
            isRecommended={lang.code === deviceLanguage}
            onPress={() => handleLanguageChange(lang.code)}
            primaryText={lang.nativeName}
            secondaryText={lang.name}
            colors={colors}
          />
        ))}
      </Card>
    </>
  );

  const renderCurrencyStep = () => (
    <>
      <View className="mb-8 items-center bg-transparent">
        <View
          className="mb-4 rounded-full p-4"
          style={{ backgroundColor: colors.textLink + '20' }}
        >
          <Ionicons name="cash-outline" size={48} color={colors.textLink} />
        </View>
        <H1 className="mb-2 text-center">{t('currencySelect.title')}</H1>
        <TextSecondary className="text-center">
          {t('currencySelect.subtitle')}
        </TextSecondary>
      </View>

      {/* Recommended currency section */}
      {sortedCurrencies.recommended.length > 0 && (
        <Card margin="none" padding="none" shadow={false}>
          {sortedCurrencies.recommended.map((currency, index) => (
            <SelectionItem
              key={currency.code}
              isSelected={selectedCurrency.code === currency.code}
              isLast={index === sortedCurrencies.recommended.length - 1}
              isRecommended
              onPress={() => handleCurrencyChange(currency)}
              primaryText={currency.name}
              secondaryText={currency.code}
              leftContent={
                <View
                  className="h-10 w-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: colors.textLink + '20' }}
                >
                  <Text
                    className="text-lg font-semibold"
                    style={{ color: colors.textLink }}
                  >
                    {currency.symbol}
                  </Text>
                </View>
              }
              colors={colors}
            />
          ))}
        </Card>
      )}

      {/* Other currencies section */}
      {sortedCurrencies.others.length > 0 && (
        <View className="mt-4 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            {t('currencySelect.otherCurrencies')}
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            {sortedCurrencies.others.map((currency, index) => (
              <SelectionItem
                key={currency.code}
                isSelected={selectedCurrency.code === currency.code}
                isLast={index === sortedCurrencies.others.length - 1}
                onPress={() => handleCurrencyChange(currency)}
                primaryText={currency.name}
                secondaryText={currency.code}
                leftContent={
                  <View
                    className="h-10 w-10 items-center justify-center rounded-full"
                    style={{ backgroundColor: colors.infoBackground }}
                  >
                    <Text
                      className="text-lg font-semibold"
                      style={{ color: colors.infoText }}
                    >
                      {currency.symbol}
                    </Text>
                  </View>
                }
                colors={colors}
              />
            ))}
          </Card>
        </View>
      )}
    </>
  );

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.screenBackground }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 24,
          paddingTop: 24 + insets.top,
          paddingBottom: 8,
        }}
        showsVerticalScrollIndicator={false}
      >
        {step === 'language' ? renderLanguageStep() : renderCurrencyStep()}
      </ScrollView>

      {/* Fixed bottom buttons */}
      <View
        className="bg-transparent px-6 pt-2"
        style={{
          backgroundColor: colors.screenBackground,
          paddingBottom: Math.max(insets.bottom, 16),
        }}
      >
        <Button
          title={step === 'currency' ? t('setup.getStarted') : t('setup.next')}
          variant="primary"
          fullWidth
          onPress={handleNext}
        />
        <Pressable
          onPress={handleSkip}
          className="mt-3 items-center py-2"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <TextSecondary className="text-base font-medium">
            {t('setup.skip')}
          </TextSecondary>
        </Pressable>
      </View>
    </View>
  );
}
