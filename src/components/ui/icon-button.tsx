import { type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, components, radii } from '@/theme';

type IconButtonSize = 'sm' | 'default' | 'lg';
type IconButtonVariant = 'default' | 'primary' | 'outline' | 'ghost';

type IconButtonProps = {
  /** Icon element to render inside the button */
  icon: ReactNode;

  /** Press handler */
  onPress: () => void;

  /** Accessibility label (required for icon-only buttons) */
  accessibilityLabel: string;

  /** Size variant */
  size?: IconButtonSize;

  /** Visual variant */
  variant?: IconButtonVariant;

  /** Disabled state */
  disabled?: boolean;

  /** Loading state - shows spinner instead of icon */
  loading?: boolean;

  /** Additional styles */
  style?: StyleProp<ViewStyle>;
};

/**
 * Circular icon button component.
 *
 * @example
 * // Default circular button
 * <IconButton
 *   icon={<ChevronIcon />}
 *   onPress={() => router.back()}
 *   accessibilityLabel="Go back"
 * />
 *
 * @example
 * // Primary filled button
 * <IconButton
 *   icon={<PlusIcon />}
 *   onPress={handleAdd}
 *   accessibilityLabel="Add item"
 *   variant="primary"
 *   size="lg"
 * />
 */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = 'default',
  variant = 'default',
  disabled = false,
  loading = false,
  style,
}: IconButtonProps) {
  const isDisabled = disabled || loading;
  const sizeValue = sizeMap[size];
  const variantStyles = variantMap[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={({ pressed }) => [
        styles.base,
        { width: sizeValue, height: sizeValue },
        variantStyles.default,
        pressed && !isDisabled && variantStyles.pressed,
        isDisabled && variantStyles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.textInverse : colors.primary}
        />
      ) : (
        icon
      )}
    </Pressable>
  );
}

const sizeMap: Record<IconButtonSize, number> = {
  sm: components.iconButton.sizeSmall,
  default: components.iconButton.size,
  lg: components.iconButton.sizeLarge,
};

const variantMap: Record<
  IconButtonVariant,
  { default: ViewStyle; pressed: ViewStyle; disabled: ViewStyle }
> = {
  default: {
    default: {
      backgroundColor: colors.background,
    },
    pressed: {
      backgroundColor: colors.border,
    },
    disabled: {
      backgroundColor: colors.background,
      opacity: 0.5,
    },
  },
  primary: {
    default: {
      backgroundColor: colors.primary,
    },
    pressed: {
      backgroundColor: colors.primaryDark,
    },
    disabled: {
      backgroundColor: colors.border,
    },
  },
  outline: {
    default: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressed: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    disabled: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      opacity: 0.5,
    },
  },
  ghost: {
    default: {
      backgroundColor: colors.transparent,
    },
    pressed: {
      backgroundColor: colors.primaryLight,
    },
    disabled: {
      backgroundColor: colors.transparent,
      opacity: 0.5,
    },
  },
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
