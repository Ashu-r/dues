import { View } from '@/components/Themed';
import { TextSecondary } from '@/components/ui';
import { H2 } from '@/components/ui/Typography';
import { useColorScheme } from '@/components/useColorScheme';
import { useThemeColors } from '@/components/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, TouchableOpacity } from 'react-native';

/**
 * ExportOptionsModal - Modal for selecting export format and action
 */
interface ExportOptionsModalProps {
  /** Whether the modal is visible */
  visible: boolean;
  /** Called when an export option is selected */
  onExport: (type: 'json' | 'csv', action: 'share' | 'save') => void;
  /** Called when modal should close */
  onClose: () => void;
}

export function ExportOptionsModal({
  visible,
  onExport,
  onClose,
}: ExportOptionsModalProps) {
  const colors = useThemeColors();
  const currentScheme = useColorScheme();
  const isDark = currentScheme === 'dark';

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      >
        <View
          className="mx-8 w-80 rounded-2xl p-6"
          style={{ backgroundColor: colors.cardBackground }}
        >
          <View className="mb-4 flex-row items-center justify-between bg-transparent">
            <H2>Export Data</H2>
            <Pressable onPress={onClose} className="rounded-full p-1">
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          <TextSecondary className="mb-4">
            Choose export format. You can save to Downloads, Drive, or share
            with other apps.
          </TextSecondary>

          {/* JSON Export */}
          <ExportOption
            title="Full Backup (JSON)"
            subtitle="All users, transactions & settings"
            iconName="code-slash"
            iconBgLight="#dbeafe"
            iconBgDark="#1e3a5f"
            iconColorLight="#2563eb"
            iconColorDark="#60a5fa"
            isDark={isDark}
            colors={colors}
            onShare={() => onExport('json', 'share')}
            onSave={() => onExport('json', 'save')}
            hasBottomMargin
          />

          {/* CSV Export */}
          <ExportOption
            title="Transactions (CSV)"
            subtitle="Spreadsheet-compatible format"
            iconName="document-text-outline"
            iconBgLight="#dcfce7"
            iconBgDark="#14532d"
            iconColorLight="#16a34a"
            iconColorDark="#4ade80"
            isDark={isDark}
            colors={colors}
            onShare={() => onExport('csv', 'share')}
            onSave={() => onExport('csv', 'save')}
          />
        </View>
      </View>
    </Modal>
  );
}

/** Internal component for export option rows */
interface ExportOptionProps {
  title: string;
  subtitle: string;
  iconName: keyof typeof Ionicons.glyphMap;
  iconBgLight: string;
  iconBgDark: string;
  iconColorLight: string;
  iconColorDark: string;
  isDark: boolean;
  colors: ReturnType<typeof useThemeColors>;
  onShare: () => void;
  onSave: () => void;
  hasBottomMargin?: boolean;
}

function ExportOption({
  title,
  subtitle,
  iconName,
  iconBgLight,
  iconBgDark,
  iconColorLight,
  iconColorDark,
  isDark,
  colors,
  onShare,
  onSave,
  hasBottomMargin = false,
}: ExportOptionProps) {
  return (
    <View
      className={`rounded-xl border p-4 ${hasBottomMargin ? 'mb-3' : ''}`}
      style={{ borderColor: colors.cardBorder }}
    >
      <View className="mb-3 flex-row items-center bg-transparent">
        <View
          className="mr-3 h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: isDark ? iconBgDark : iconBgLight }}
        >
          <Ionicons
            name={iconName}
            size={20}
            color={isDark ? iconColorDark : iconColorLight}
          />
        </View>
        <View className="flex-1 bg-transparent">
          <Text className="font-semibold" style={{ color: colors.textPrimary }}>
            {title}
          </Text>
          <Text className="text-sm" style={{ color: colors.textSecondary }}>
            {subtitle}
          </Text>
        </View>
      </View>

      <View className="flex-row space-x-3 bg-transparent">
        <TouchableOpacity
          onPress={onShare}
          className="flex-1 flex-row items-center justify-center rounded-lg py-2"
          style={{ backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }}
        >
          <Ionicons name="share-outline" size={16} color={colors.textPrimary} />
          <Text
            className="ml-2 font-medium"
            style={{ color: colors.textPrimary }}
          >
            Share
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onSave}
          className="flex-1 flex-row items-center justify-center rounded-lg py-2"
          style={{ backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }}
        >
          <Ionicons name="save-outline" size={16} color={colors.textPrimary} />
          <Text
            className="ml-2 font-medium"
            style={{ color: colors.textPrimary }}
          >
            Save
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
