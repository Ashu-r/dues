import { View } from '@/components/Themed';
import { Card } from '@/components/ui';
import { H2, TextPrimary, TextSecondary } from '@/components/ui/Typography';
import { useThemeColors } from '@/components/useThemeColor';
import { useTranslation } from '@/hooks/useTranslation';
import { isDeviceCountryCurrency } from '@/utils/countryToCurrency';
import { CURRENCIES, CurrencyConfig } from '@/utils/settings';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import {
  Modal,
  Pressable,
  View as RNView,
  ScrollView,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CurrencyPickerModalProps {
  visible: boolean;
  selectedCurrency: CurrencyConfig;
  onSelect: (currency: CurrencyConfig) => void;
  onClose: () => void;
}

interface CurrencyItemProps {
  currency: CurrencyConfig;
  isSelected: boolean;
  isLast: boolean;
  isRecommended?: boolean;
  onSelect: (currency: CurrencyConfig) => void;
  colors: ReturnType<typeof useThemeColors>;
  t: (key: string) => string;
}

function CurrencyItem({
  currency,
  isSelected,
  isLast,
  isRecommended,
  onSelect,
  colors,
  t,
}: CurrencyItemProps) {
  return (
    <TouchableOpacity
      onPress={() => onSelect(currency)}
      className={`flex-row items-center px-4 py-4 ${!isLast ? 'border-b' : ''}`}
      style={{
        backgroundColor: isSelected ? colors.textLink + '10' : 'transparent',
        borderColor: colors.cardBorder,
      }}
    >
      <View
        className="mr-4 h-10 w-10 items-center justify-center rounded-full"
        style={{
          backgroundColor: isRecommended
            ? colors.textLink + '20'
            : colors.infoBackground,
        }}
      >
        <Text
          className="text-lg font-semibold"
          style={{
            color: isRecommended ? colors.textLink : colors.infoText,
          }}
        >
          {currency.symbol}
        </Text>
      </View>
      <View className="flex-1 bg-transparent">
        <View className="flex-row items-center bg-transparent">
          <TextPrimary
            className="text-base font-medium"
            style={isSelected ? { color: colors.textLink } : undefined}
          >
            {currency.name}
          </TextPrimary>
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
        <TextSecondary className="text-sm">{currency.code}</TextSecondary>
      </View>
      {isSelected && (
        <Ionicons name="checkmark-circle" size={24} color={colors.textLink} />
      )}
    </TouchableOpacity>
  );
}

export function CurrencyPickerModal({
  visible,
  selectedCurrency,
  onSelect,
  onClose,
}: CurrencyPickerModalProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const sortedCurrencies = useMemo(() => {
    const recommended = CURRENCIES.filter((c) => isDeviceCountryCurrency(c));
    const others = CURRENCIES.filter((c) => !isDeviceCountryCurrency(c));
    return { recommended, others };
  }, []);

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
          <H2>{t('currencySelect.title')}</H2>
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
          {/* Recommended currency section */}
          {sortedCurrencies.recommended.length > 0 && (
            <Card margin="none" padding="none" shadow={false}>
              {sortedCurrencies.recommended.map((currency, index) => (
                <CurrencyItem
                  key={currency.code}
                  currency={currency}
                  isSelected={selectedCurrency.code === currency.code}
                  isLast={index === sortedCurrencies.recommended.length - 1}
                  isRecommended
                  onSelect={onSelect}
                  colors={colors}
                  t={t}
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
                  <CurrencyItem
                    key={currency.code}
                    currency={currency}
                    isSelected={selectedCurrency.code === currency.code}
                    isLast={index === sortedCurrencies.others.length - 1}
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
