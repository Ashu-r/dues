import { View } from '@/components/Themed';
import {
  CurrencyPickerModal,
  ExportOptionsModal,
  IconBox,
  SettingsItem,
} from '@/components/settings';
import { Card, TextSecondary, useToast } from '@/components/ui';
import { useColorScheme } from '@/components/useColorScheme';
import { useThemeColors } from '@/components/useThemeColor';
import { DEVELOPER_EMAIL } from '@/constants/AppConfig';
import {
  exportAllData,
  exportTransactionsCSV,
  saveToDevice,
} from '@/utils/exportData';
import { CurrencyConfig, getCurrency, setCurrency } from '@/utils/settings';
import * as Linking from 'expo-linking';
import { useCallback, useEffect, useState } from 'react';
import { Appearance, Image, Pressable, ScrollView, Text } from 'react-native';

export default function SettingsScreen() {
  const currentScheme = useColorScheme();
  const colors = useThemeColors();
  const [isDark, setIsDark] = useState(currentScheme === 'dark');
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyConfig>({
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
  });
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { showToast } = useToast();

  // Load saved currency on mount
  useEffect(() => {
    const loadCurrency = async () => {
      const currency = await getCurrency();
      setSelectedCurrency(currency);
    };
    loadCurrency();
  }, []);

  useEffect(() => {
    setIsDark(currentScheme === 'dark');
  }, [currentScheme]);

  const toggleTheme = () => {
    const newScheme = isDark ? 'light' : 'dark';
    Appearance.setColorScheme(newScheme);
    setIsDark(!isDark);
    showToast(`Switched to ${newScheme} mode`, 'success');
  };

  const handleCurrencySelect = useCallback(
    async (currency: CurrencyConfig) => {
      await setCurrency(currency);
      setSelectedCurrency(currency);
      setShowCurrencyPicker(false);
      showToast(`Currency set to ${currency.name}`, 'success');
    },
    [showToast],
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
        showToast('Failed to generate export file', 'error');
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
          showToast('File saved successfully', 'success');
        } else {
          showToast(saveResult.error || 'Failed to save file', 'error');
        }
      } else {
        if (result.success) {
          showToast('Export successful', 'success');
        }
      }
    } catch {
      showToast('An error occurred while exporting', 'error');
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
            Appearance
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            <SettingsItem
              title="Theme"
              subtitle={isDark ? 'Dark mode' : 'Light mode'}
              leftIcon={
                <IconBox
                  name={isDark ? 'moon' : 'sunny'}
                  bgLight="#dbeafe"
                  bgDark="#1e3a5f"
                  iconLight="#2563eb"
                  iconDark="#60a5fa"
                />
              }
              rightElement={
                <Pressable
                  onPress={toggleTheme}
                  className="h-8 w-14 justify-center rounded-full p-1"
                  style={{
                    backgroundColor: isDark ? '#3b82f6' : '#d1d5db',
                  }}
                >
                  <View
                    className="h-6 w-6 rounded-full shadow-sm"
                    style={{
                      backgroundColor: '#fff',
                      transform: [{ translateX: isDark ? 24 : 0 }],
                    }}
                  />
                </Pressable>
              }
              isLast
            />
          </Card>
        </View>

        {/* Preferences Section */}
        <View className="mx-4 mt-6 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            Preferences
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            <SettingsItem
              title="Currency"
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
              isLast
            />
          </Card>
        </View>

        {/* Data Management Section */}
        <View className="mx-4 mt-6 bg-transparent">
          <TextSecondary className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider">
            Data
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            <SettingsItem
              title="Export Data"
              subtitle="Save or share your data"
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
            Support
          </TextSecondary>
          <Card margin="none" padding="none" shadow={false}>
            <SettingsItem
              title="Contact Developer"
              subtitle="Send feedback or report issues"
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
            About
          </TextSecondary>
          <Card margin="none" padding="medium" shadow={false}>
            <View className="items-center bg-transparent py-4">
              <Image
                source={require('@/assets/images/icon2.png')}
                className="mb-3 h-20 w-20 rounded-2xl"
                resizeMode="contain"
              />
              <Text
                className="text-xl font-bold"
                style={{ color: colors.textPrimary }}
              >
                Dues
              </Text>
              <TextSecondary className="mt-4 text-center text-sm">
                Track your dues with ease..{'\n'}Made with ❤️ by Ashur
              </TextSecondary>
            </View>
          </Card>
        </View>
      </ScrollView>

      {/* Currency Picker Modal */}
      <CurrencyPickerModal
        visible={showCurrencyPicker}
        selectedCurrency={selectedCurrency}
        onSelect={handleCurrencySelect}
        onClose={() => setShowCurrencyPicker(false)}
      />

      {/* Export Options Modal */}
      <ExportOptionsModal
        visible={showExportOptions}
        onExport={handleExport}
        onClose={() => setShowExportOptions(false)}
      />
    </View>
  );
}
