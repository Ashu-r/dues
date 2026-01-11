import { useCurrency, useLanguage } from '@/components/SettingsContext';
import { View } from '@/components/Themed';
import {
  CurrencyPickerModal,
  ExportOptionsModal,
  IconBox,
  LanguagePickerModal,
  SettingsItem,
  ThemeToggle,
} from '@/components/settings';
import { Card, TextSecondary, useToast } from '@/components/ui';
import { H1 } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { DEVELOPER_EMAIL } from '@/constants/AppConfig';
import { useTranslation } from '@/hooks/useTranslation';
import { SUPPORTED_LANGUAGES, SupportedLocale } from '@/i18n';
import {
  exportAllData,
  exportTransactionsCSV,
  saveToDevice,
} from '@/utils/exportData';
import { CurrencyConfig, LanguageCode } from '@/utils/settings';
import * as Linking from 'expo-linking';
import { useCallback, useState } from 'react';
import { Image, ScrollView } from 'react-native';

export default function SettingsScreen() {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const { currency: selectedCurrency, setCurrency } = useCurrency();
  const { language: selectedLanguage, setLanguage } = useLanguage();
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { showToast } = useToast();

  const currentLanguageDisplay =
    SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage)?.nativeName ??
    'English';

  const handleCurrencySelect = useCallback(
    async (currency: CurrencyConfig) => {
      await setCurrency(currency);
      setShowCurrencyPicker(false);
      showToast(t('toast.currencySet', { name: currency.name }), 'success');
    },
    [setCurrency, showToast, t],
  );

  const handleLanguageSelect = useCallback(
    async (language: SupportedLocale) => {
      await setLanguage(language as LanguageCode);
      setShowLanguagePicker(false);
      const langName =
        SUPPORTED_LANGUAGES.find((l) => l.code === language)?.name ?? language;
      showToast(t('toast.languageSet', { name: langName }), 'success');
    },
    [setLanguage, showToast, t],
  );

  const handleExport = async (
    type: 'json' | 'csv',
    action: 'share' | 'save',
  ) => {
    setIsExporting(true);
    setShowExportOptions(false);

    try {
      const shouldShare = action === 'share';
      const result =
        type === 'json'
          ? await exportAllData(shouldShare)
          : await exportTransactionsCSV(shouldShare);

      if (!result.success || !result.filePath || !result.fileName) {
        showToast(t('toast.exportGenerateFailed'), 'error');
        return;
      }

      if (action === 'save') {
        const mimeType = type === 'json' ? 'application/json' : 'text/csv';
        const saveResult = await saveToDevice(
          result.filePath,
          result.fileName,
          mimeType,
        );

        if (saveResult.success) {
          showToast(t('toast.fileSaved'), 'success');
        } else {
          showToast(saveResult.error || t('toast.fileSaveFailed'), 'error');
        }
      } else {
        if (result.success) {
          showToast(t('toast.exportSuccess'), 'success');
        }
      }
    } catch {
      showToast(t('toast.exportError'), 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleContact = () => {
    Linking.openURL(`mailto:${DEVELOPER_EMAIL}?subject=Dues App Feedback`);
  };

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.screenBackground }}
    >
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Appearance Section */}
        <View className="mx-4 mt-4 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            {t('settings.appearance')}
          </TextSecondary>
          <Card margin="none" padding="medium" shadow={false}>
            <ThemeToggle />
          </Card>
        </View>

        {/* Preferences Section */}
        <View className="mx-4 mt-6 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            {t('settings.preferences')}
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            <SettingsItem
              title={t('settings.currency')}
              subtitle={`${selectedCurrency.symbol} ${selectedCurrency.name}`}
              leftIcon={
                <IconBox
                  name="cash-outline"
                  bgLight="#dcfce7"
                  bgDark="#14532d"
                  iconLight="#16a34a"
                  iconDark="#4ade80"
                />
              }
              showChevron
              onPress={() => setShowCurrencyPicker(true)}
            />
            <SettingsItem
              title={t('settings.language')}
              subtitle={currentLanguageDisplay}
              leftIcon={
                <IconBox
                  name="language-outline"
                  bgLight="#dbeafe"
                  bgDark="#1e3a5f"
                  iconLight="#3b82f6"
                  iconDark="#60a5fa"
                />
              }
              showChevron
              onPress={() => setShowLanguagePicker(true)}
              isLast
            />
          </Card>
        </View>

        {/* Data Management Section */}
        <View className="mx-4 mt-6 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            {t('settings.data')}
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            <SettingsItem
              title={t('settings.exportData')}
              subtitle={t('settings.exportSubtitle')}
              leftIcon={
                <IconBox
                  name="download-outline"
                  bgLight="#fef3c7"
                  bgDark="#713f12"
                  iconLight="#d97706"
                  iconDark="#fbbf24"
                />
              }
              showChevron
              onPress={() => setShowExportOptions(true)}
              disabled={isExporting}
              isLast
            />
          </Card>
        </View>

        {/* Support Section */}
        <View className="mx-4 mt-6 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            {t('settings.support')}
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            <SettingsItem
              title={t('settings.contact')}
              subtitle={t('settings.contactSubtitle')}
              leftIcon={
                <IconBox
                  name="mail-outline"
                  bgLight="#e0e7ff"
                  bgDark="#312e81"
                  iconLight="#4f46e5"
                  iconDark="#a5b4fc"
                />
              }
              showChevron
              onPress={handleContact}
              isLast
            />
          </Card>
        </View>

        {/* About Section */}
        <View className="mx-4 mb-8 mt-6 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            {t('settings.about')}
          </TextSecondary>
          <Card margin="none" padding="medium" shadow={false}>
            <View className="items-center bg-transparent py-4">
              <Image
                source={require('@/assets/images/icon.png')}
                className="mb-3 h-20 w-20 rounded-2xl"
                resizeMode="contain"
              />
              <H1>Dues</H1>
              <TextSecondary className="mt-4 text-center text-sm">
                {t('settings.aboutTagline')}
                {'\n'}
                {t('settings.madeWith')}
              </TextSecondary>
            </View>
          </Card>
        </View>
      </ScrollView>

      <CurrencyPickerModal
        visible={showCurrencyPicker}
        selectedCurrency={selectedCurrency}
        onSelect={handleCurrencySelect}
        onClose={() => setShowCurrencyPicker(false)}
      />

      <LanguagePickerModal
        visible={showLanguagePicker}
        selectedLanguage={selectedLanguage as SupportedLocale}
        onSelect={handleLanguageSelect}
        onClose={() => setShowLanguagePicker(false)}
      />

      <ExportOptionsModal
        visible={showExportOptions}
        onExport={handleExport}
        onClose={() => setShowExportOptions(false)}
      />
    </View>
  );
}
