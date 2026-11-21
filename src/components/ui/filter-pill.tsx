import { Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

type Variant = 'outlined' | 'filled';

type FilterPillProps = {
  /** Label text to display */
  label: string;

  /** Whether the pill is in selected state */
  selected: boolean;

  /** Callback when pill is pressed */
  onPress: () => void;

  /** Visual variant */
  variant?: Variant;

  /** Whether the pill is disabled */
  disabled?: boolean;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Filter pill component for toggleable filter options.
 *
 * Used in search filters, blood group selection, and other multi-select UIs.
 * Provides clear visual feedback for selected/unselected states.
 *
 * @example
 * <FilterPill
 *   label="Available now"
 *   selected={filters.availableNow}
 *   onPress={() => toggleFilter('availableNow')}
 * />
 */
export function FilterPill({
  label,
  selected,
  onPress,
  variant = 'outlined',
  disabled,
  style,
}: FilterPillProps) {
  const containerStyle = [
    styles.container,
    variant === 'outlined' && styles.outlined,
    variant === 'filled' && styles.filled,
    selected && styles.selected,
    selected && variant === 'outlined' && styles.selectedOutlined,
    selected && variant === 'filled' && styles.selectedFilled,
    disabled && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.text,
    selected && styles.textSelected,
    disabled && styles.textDisabled,
  ];

  return (
    <Pressable
      style={({ pressed }) => [containerStyle, pressed && !disabled && styles.pressed]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
    >
      <AppText style={textStyle}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 36,
  },

  // Variant styles
  outlined: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filled: {
    backgroundColor: colors.background,
  },

  // Selected states
  selected: {},
  selectedOutlined: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySurface,
  },
  selectedFilled: {
    backgroundColor: colors.primary,
  },

  // Disabled state
  disabled: {
    opacity: 0.4,
  },

  // Pressed state
  pressed: {
    opacity: 0.7,
  },

  // Text styles
  text: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  textSelected: {
    color: colors.primary,
  },
  textDisabled: {
    color: colors.textDisabled,
  },
});

// Override for filled + selected state
const selectedFilledTextStyle = StyleSheet.create({
  text: {
    color: colors.textInverse,
  },
});

// Apply filled selected text color
StyleSheet.flatten([styles.textSelected, selectedFilledTextStyle.text]);
