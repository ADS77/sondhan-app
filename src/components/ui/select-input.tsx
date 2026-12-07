import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from './app-text';
import { colors, components, spacing, typography } from '@/theme';

type SelectInputIcon = 'chevron' | 'calendar' | 'none';

type SelectInputProps = {
  /** Field label */
  label: string;

  /** Current selected value to display */
  value: string | null;

  /** Placeholder text when no value is selected */
  placeholder?: string;

  /** Press handler to open picker */
  onPress: () => void;

  /** Whether the field is required */
  required?: boolean;

  /** Whether the field is optional (shows label) */
  optional?: boolean;

  /** Error message */
  error?: string;

  /** Helper text */
  helperText?: string;

  /** Disabled state */
  disabled?: boolean;

  /** Right icon type */
  icon?: SelectInputIcon;

  /** Custom right icon (overrides icon prop) */
  rightIcon?: ReactNode;

  /** Additional container styles */
  style?: StyleProp<ViewStyle>;
};

/**
 * Select input trigger component for opening pickers/modals.
 *
 * @example
 * // Basic select with chevron
 * <SelectInput
 *   label="District"
 *   value={district}
 *   placeholder="Select district"
 *   onPress={() => setShowDistrictPicker(true)}
 *   required
 * />
 *
 * @example
 * // Date picker trigger
 * <SelectInput
 *   label="Date of birth"
 *   value={formatDate(dateOfBirth)}
 *   placeholder="Select date"
 *   onPress={() => setShowDatePicker(true)}
 *   icon="calendar"
 *   required
 * />
 */
export function SelectInput({
  label,
  value,
  placeholder = 'Select',
  onPress,
  required = false,
  optional = false,
  error,
  helperText,
  disabled = false,
  icon = 'chevron',
  rightIcon,
  style,
}: SelectInputProps) {
  const hasValue = value !== null && value !== '';
  const message = error ?? helperText;

  const renderIcon = () => {
    if (rightIcon) return rightIcon;

    const iconColor = colors.textSecondary;
    const iconSize = components.icon.default;

    switch (icon) {
      case 'calendar':
        return (
          <Svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke={iconColor}
            strokeWidth={1.8}
          >
            <Rect x="3" y="5" width="18" height="16" rx="2" />
            <Path d="M3 10h18M8 3v4M16 3v4" />
          </Svg>
        );
      case 'chevron':
        return (
          <Svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke={iconColor}
            strokeWidth={1.8}
          >
            <Path d="m6 9 6 6 6-6" />
          </Svg>
        );
      case 'none':
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, style]}>
      {/* Label */}
      <AppText style={styles.label}>
        {label}
        {required && <AppText style={styles.required}> *</AppText>}
        {optional && <AppText style={styles.optional}> (optional)</AppText>}
      </AppText>

      {/* Input trigger */}
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${hasValue ? value : placeholder}`}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.input,
          error && styles.inputError,
          disabled && styles.inputDisabled,
          pressed && !disabled && styles.inputPressed,
        ]}
      >
        <AppText
          style={[styles.valueText, !hasValue && styles.placeholderText]}
          numberOfLines={1}
        >
          {hasValue ? value : placeholder}
        </AppText>
        {renderIcon()}
      </Pressable>

      {/* Helper/Error message */}
      {message && (
        <AppText
          variant="bodySmall"
          color={error ? 'error' : 'textSecondary'}
          style={styles.message}
        >
          {message}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: components.input.gap,
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  required: {
    color: colors.primary,
    fontWeight: '700',
  },
  optional: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  input: {
    height: components.select.height,
    borderRadius: components.select.radius,
    borderWidth: components.select.borderWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: components.select.horizontalPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputError: {
    borderColor: colors.error,
  },
  inputDisabled: {
    backgroundColor: colors.background,
    opacity: 0.7,
  },
  inputPressed: {
    borderColor: colors.primary,
  },
  valueText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  placeholderText: {
    color: colors.textMuted,
  },
  message: {
    paddingHorizontal: spacing.xs,
  },
});
