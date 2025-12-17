import { View } from '@/components/Themed';
import { H2 } from '@/components/ui/Typography';
import { useColorScheme } from '@/components/useColorScheme';
import { useThemeColors } from '@/components/useThemeColor';
import { CURRENCIES, CurrencyConfig } from '@/utils/settings';
import { Ionicons } from '@expo/vector-icons';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
} from 'react-native';

/**
 * CurrencyPickerModal - Modal for selecting currency preference
 */
interface CurrencyPickerModalProps {
  /** Whether the modal is visible */
  visible: boolean;
  /** Currently selected currency */
  selectedCurrency: CurrencyConfig;
  /** Called when a currency is selected */
  onSelect: (currency: CurrencyConfig) => void;
  /** Called when modal should close */
  onClose: () => void;
}

export function CurrencyPickerModal({
  visible,
  selectedCurrency,
  onSelect,
  onClose,
}: CurrencyPickerModalProps) {
  const colors = useThemeColors();
  const currentScheme = useColorScheme();
  const isDark = currentScheme === 'dark';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View
        className="flex-1 justify-end"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      >
        <View
          className="rounded-t-3xl pb-8"
          style={{ backgroundColor: colors.cardBackground }}
        >
          <View
            className="flex-row items-center justify-between border-b p-4"
            style={{ borderColor: colors.cardBorder }}
          >
            <H2>Select Currency</H2>
            <Pressable onPress={onClose} className="rounded-full p-2">
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </Pressable>
          </View>
          <ScrollView className="max-h-96">
            {CURRENCIES.map((currency, index) => (
              <TouchableOpacity
                key={currency.code}
                onPress={() => onSelect(currency)}
                className="flex-row items-center px-4 py-4"
                style={
                  index < CURRENCIES.length - 1
                    ? { borderBottomWidth: 1, borderColor: colors.cardBorder }
                    : undefined
                }
              >
                <View
                  className="mr-4 h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: isDark ? '#1e3a5f' : colors.infoBackground,
                  }}
                >
                  <Text
                    className="text-lg font-semibold"
                    style={{ color: isDark ? '#60a5fa' : colors.infoText }}
                  >
                    {currency.symbol}
                  </Text>
                </View>
                <View className="flex-1 bg-transparent">
                  <Text
                    className="text-base font-medium"
                    style={{ color: colors.textPrimary }}
                  >
                    {currency.name}
                  </Text>
                  <Text
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    {currency.code}
                  </Text>
                </View>
                {selectedCurrency.code === currency.code && (
                  <Ionicons
                    name="checkmark"
                    size={24}
                    color={colors.balancePositive}
                  />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
