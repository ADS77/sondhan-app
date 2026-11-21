import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

type StepperProps = {
  /** Current numeric value */
  value: number;

  /** Minimum allowed value */
  min: number;

  /** Maximum allowed value */
  max: number;

  /** Step increment/decrement amount */
  step?: number;

  /** Callback when value changes */
  onChange: (value: number) => void;

  /** Optional label to display (e.g., "units") */
  label?: string;

  /** Optional suffix to display after value (e.g., "kg", "units") */
  suffix?: string;

  /** Whether the stepper is disabled */
  disabled?: boolean;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Stepper component for incrementing/decrementing numeric values.
 *
 * Features:
 * - Plus/minus buttons with visual feedback
 * - Respects min/max boundaries
 * - Configurable step amount
 * - Disabled state handling
 * - Optional label and suffix display
 *
 * Used for blood unit selection, quantity inputs, etc.
 *
 * @example
 * <Stepper
 *   value={units}
 *   min={1}
 *   max={10}
 *   onChange={setUnits}
 *   label="Blood units"
 *   suffix="units"
 * />
 */
export function Stepper({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  suffix,
  disabled,
  style,
}: StepperProps) {
  const canDecrement = value > min && !disabled;
  const canIncrement = value < max && !disabled;

  const handleDecrement = () => {
    if (canDecrement) {
      onChange(Math.max(min, value - step));
    }
  };

  const handleIncrement = () => {
    if (canIncrement) {
      onChange(Math.min(max, value + step));
    }
  };

  const displayValue = suffix ? `${value} ${suffix}` : value.toString();

  return (
    <View style={[styles.container, style]}>
      {label && (
        <AppText variant="label" color="textSecondary" style={styles.label}>
          {label}
        </AppText>
      )}

      <View style={styles.stepperRow}>
        {/* Decrement button */}
        <Pressable
          onPress={handleDecrement}
          disabled={!canDecrement}
          style={({ pressed }) => [
            styles.button,
            !canDecrement && styles.buttonDisabled,
            pressed && canDecrement && styles.buttonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Decrease"
          accessibilityState={{ disabled: !canDecrement }}
        >
          <AppText style={[styles.buttonText, !canDecrement && styles.buttonTextDisabled]}>
            −
          </AppText>
        </Pressable>

        {/* Value display */}
        <View style={styles.valueContainer}>
          <AppText style={styles.value} numeric>
            {displayValue}
          </AppText>
        </View>

        {/* Increment button */}
        <Pressable
          onPress={handleIncrement}
          disabled={!canIncrement}
          style={({ pressed }) => [
            styles.button,
            !canIncrement && styles.buttonDisabled,
            pressed && canIncrement && styles.buttonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Increase"
          accessibilityState={{ disabled: !canIncrement }}
        >
          <AppText style={[styles.buttonText, !canIncrement && styles.buttonTextDisabled]}>
            +
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    textTransform: 'uppercase',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPressed: {
    backgroundColor: colors.background,
    borderColor: colors.primary,
  },
  buttonDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    opacity: 0.4,
  },
  buttonText: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  buttonTextDisabled: {
    color: colors.textDisabled,
  },
  valueContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
  },
  value: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '800',
    fontFamily: 'Manrope_800ExtraBold',
    color: colors.navy,
  },
});
