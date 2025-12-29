import { Platform, StyleProp, ViewStyle } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface FormContainerProps {
  children: React.ReactNode;
  /** Additional padding at bottom for content (default: 32) */
  bottomPadding?: number;
  /** Extra scroll height above keyboard (default: 80 on Android, 120 on iOS) */
  extraScrollHeight?: number;
  /** Custom content container style */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Custom style for the scroll view */
  style?: StyleProp<ViewStyle>;
}

/**
 * A reusable form container that provides keyboard-aware scrolling.
 * Automatically scrolls to focused inputs and handles keyboard avoidance
 * on both iOS and Android.
 *
 * @example
 * ```tsx
 * <FormContainer>
 *   <InputController name="email" ... />
 *   <InputController name="password" ... />
 *   <Button title="Submit" ... />
 * </FormContainer>
 * ```
 */
export default function FormContainer({
  children,
  bottomPadding = 32,
  extraScrollHeight,
  contentContainerStyle,
  style,
}: FormContainerProps) {
  const defaultExtraScrollHeight = Platform.OS === 'ios' ? 120 : 80;

  return (
    <KeyboardAwareScrollView
      style={[{ flex: 1 }, style]}
      contentContainerStyle={[
        { padding: 16, paddingBottom: bottomPadding },
        contentContainerStyle,
      ]}
      enableOnAndroid={true}
      enableAutomaticScroll={true}
      extraScrollHeight={extraScrollHeight ?? defaultExtraScrollHeight}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}
