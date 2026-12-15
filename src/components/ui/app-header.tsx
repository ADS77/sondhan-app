import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { AppText } from './app-text';
import { colors, components, spacing, typography } from '@/theme';

type BackAction = 'back' | 'close' | 'none';

type AppHeaderProps = {
  /** Screen title displayed in the center */
  title: string;

  /** Back button behavior: 'back' (chevron), 'close' (X), or 'none' */
  backAction?: BackAction;

  /** Custom back handler. If not provided, uses router.back() */
  onBack?: () => void;

  /** Right-side action element (button, text link, etc.) */
  rightAction?: ReactNode;

  /** Subtitle text below the title */
  subtitle?: string;

  /** Additional style for the header container */
  style?: StyleProp<ViewStyle>;

  /** Whether to show border at the bottom */
  showBorder?: boolean;
};

/**
 * Reusable screen header component with safe area handling.
 *
 * @example
 * // Simple header with back button
 * <AppHeader title="Notifications" />
 *
 * @example
 * // Header with close button and right action
 * <AppHeader
 *   title="Create request"
 *   backAction="close"
 *   rightAction={<Pressable><AppText>Save</AppText></Pressable>}
 * />
 *
 * @example
 * // Header with no back button
 * <AppHeader title="Home" backAction="none" />
 */
export function AppHeader({
  title,
  backAction = 'back',
  onBack,
  rightAction,
  subtitle,
  style,
  showBorder = false,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + spacing.md },
        showBorder && styles.containerBorder,
        style,
      ]}
    >
      {/* Left: Back/Close button or spacer */}
      <View style={styles.leftContainer}>
        {backAction !== 'none' ? (
          <Pressable
            onPress={handleBack}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={backAction === 'close' ? 'Close' : 'Go back'}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {backAction === 'close' ? (
              <Svg
                width={components.icon.default}
                height={components.icon.default}
                viewBox="0 0 24 24"
                fill="none"
                stroke={colors.navy}
                strokeWidth={1.8}
              >
                <Path d="M18 6 6 18M6 6l12 12" />
              </Svg>
            ) : (
              <Svg
                width={components.icon.default}
                height={components.icon.default}
                viewBox="0 0 24 24"
                fill="none"
                stroke={colors.navy}
                strokeWidth={1.8}
              >
                <Path d="m15 18-6-6 6-6" />
              </Svg>
            )}
          </Pressable>
        ) : (
          <View style={styles.iconButtonSpacer} />
        )}
      </View>

      {/* Center: Title and optional subtitle */}
      <View style={styles.centerContainer}>
        <AppText style={styles.title} numberOfLines={1}>
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
            {subtitle}
          </AppText>
        )}
      </View>

      {/* Right: Action or spacer */}
      <View style={styles.rightContainer}>
        {rightAction ?? <View style={styles.iconButtonSpacer} />}
      </View>
    </View>
  );
}

/**
 * Header action button for text-based actions (Save, Edit, Done, etc.)
 */
type HeaderActionProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'default';
};

export function HeaderAction({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: HeaderActionProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <AppText
        variant="body"
        color={isDisabled ? 'textDisabled' : variant === 'primary' ? 'primary' : 'textSecondary'}
        style={styles.actionText}
      >
        {loading ? 'Loading...' : label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: components.header.paddingHorizontal,
    paddingBottom: spacing.md,
    minHeight: components.header.minHeight,
    backgroundColor: colors.surface,
  },
  containerBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leftContainer: {
    width: components.iconButton.size,
    alignItems: 'flex-start',
    flexShrink: 0,
  },
  centerContainer: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightContainer: {
    // Icon buttons occupy iconButton.size; text actions (e.g. "Mark all read")
    // need to grow to their intrinsic width instead of being squeezed.
    minWidth: components.iconButton.size,
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  iconButton: {
    width: components.iconButton.size,
    height: components.iconButton.size,
    borderRadius: components.iconButton.radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonSpacer: {
    width: components.iconButton.size,
  },
  title: {
    ...typography.h2,
    color: colors.navy,
    textAlign: 'center',
  },
  actionText: {
    fontWeight: '600',
  },
});
