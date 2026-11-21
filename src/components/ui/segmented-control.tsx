import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

export type SegmentedControlOption<T extends string = string> = {
  /** Unique value identifier */
  value: T;

  /** Display label */
  label: string;
};

type SegmentedControlProps<T extends string = string> = {
  /** Array of options to display */
  options: SegmentedControlOption<T>[];

  /** Currently selected value */
  value: T;

  /** Callback when selection changes */
  onChange: (value: T) => void;

  /** Whether the control is disabled */
  disabled?: boolean;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Segmented control component for mutually exclusive options.
 *
 * iOS-style segmented control with smooth transitions and clear visual states.
 * Used for urgency selection, filter toggles, view mode switches, etc.
 *
 * Features:
 * - 2-4 options supported
 * - Single selection (mutually exclusive)
 * - Clear visual feedback
 * - Accessible with proper ARIA attributes
 *
 * @example
 * <SegmentedControl
 *   options={[
 *     { value: 'emergency', label: 'Emergency' },
 *     { value: 'within-24h', label: 'Within 24h' },
 *     { value: 'scheduled', label: 'Scheduled' },
 *   ]}
 *   value={urgency}
 *   onChange={setUrgency}
 * />
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  disabled,
  style,
}: SegmentedControlProps<T>) {
  if (options.length < 2 || options.length > 4) {
    console.warn('SegmentedControl: 2-4 options supported, received', options.length);
  }

  return (
    <View style={[styles.container, style]}>
      {options.map((option, index) => {
        const isSelected = option.value === value;
        const isFirst = index === 0;
        const isLast = index === options.length - 1;

        return (
          <Pressable
            key={option.value}
            onPress={() => !disabled && onChange(option.value)}
            disabled={disabled}
            style={({ pressed }) => [
              styles.segment,
              isFirst && styles.segmentFirst,
              isLast && styles.segmentLast,
              isSelected && styles.segmentSelected,
              pressed && !disabled && !isSelected && styles.segmentPressed,
              disabled && styles.segmentDisabled,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected, disabled }}
            accessibilityLabel={option.label}
          >
            <AppText
              style={[
                styles.segmentText,
                isSelected && styles.segmentTextSelected,
                disabled && styles.segmentTextDisabled,
              ]}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: radii.md,
    padding: spacing.xs / 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.sm,
  },
  segmentFirst: {
    marginRight: spacing.xs / 2,
  },
  segmentLast: {
    marginLeft: spacing.xs / 2,
  },
  segmentSelected: {
    backgroundColor: colors.surface,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentPressed: {
    backgroundColor: colors.surface,
    opacity: 0.7,
  },
  segmentDisabled: {
    opacity: 0.4,
  },
  segmentText: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentTextSelected: {
    color: colors.textPrimary,
  },
  segmentTextDisabled: {
    color: colors.textDisabled,
  },
});
