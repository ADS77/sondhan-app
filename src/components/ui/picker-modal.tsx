import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText } from './app-text';
import { BottomSheet } from './bottom-sheet';
import { colors, components, radii, spacing } from '@/theme';

type PickerOption<T> = {
  /** Unique value for the option */
  value: T;
  /** Display label for the option */
  label: string;
};

type PickerModalProps<T> = {
  /** Whether the picker is visible */
  visible: boolean;

  /** Callback when the picker should be closed */
  onClose: () => void;

  /** Title displayed at the top */
  title: string;

  /** Array of options to display */
  options: PickerOption<T>[];

  /** Currently selected value */
  selectedValue: T | null;

  /** Callback when an option is selected */
  onSelect: (value: T) => void;

  /** Optional cancel button label (default: 'Cancel') */
  cancelLabel?: string;

  /** Search placeholder (if searchable in future) */
  searchPlaceholder?: string;

  /** Snap point as percentage of screen height (default: 60%) */
  snapPoint?: number;
};

/**
 * Picker modal for selecting from a list of options.
 *
 * @example
 * <PickerModal
 *   visible={showDistrictPicker}
 *   onClose={() => setShowDistrictPicker(false)}
 *   title="Select District"
 *   options={districts.map(d => ({ value: d, label: d }))}
 *   selectedValue={district}
 *   onSelect={(value) => {
 *     setDistrict(value);
 *     setShowDistrictPicker(false);
 *   }}
 * />
 */
export function PickerModal<T extends string | number>({
  visible,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
  cancelLabel = 'Cancel',
  snapPoint = 60,
}: PickerModalProps<T>) {
  const insets = useSafeAreaInsets();

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      snapPoint={snapPoint}
      scrollable={false}
      style={{ paddingBottom: Math.max(insets.bottom, spacing.lg) }}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${cancelLabel}, close picker`}
        >
          <AppText variant="body" color="textSecondary">
            {cancelLabel}
          </AppText>
        </Pressable>
        <AppText variant="h3" color="navy" style={styles.title}>
          {title}
        </AppText>
        <View style={styles.headerSpacer} />
      </View>

      {/* Options list */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        {options.map((option) => {
          const isSelected = option.value === selectedValue;

          return (
            <Pressable
              key={String(option.value)}
              style={[styles.option, isSelected && styles.optionSelected]}
              onPress={() => onSelect(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={option.label}
            >
              <AppText
                variant="body"
                color={isSelected ? 'primary' : 'textPrimary'}
                style={isSelected && styles.optionTextSelected}
              >
                {option.label}
              </AppText>
              {isSelected && (
                <Svg
                  width={components.icon.default}
                  height={components.icon.default}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={colors.primary}
                  strokeWidth={2}
                >
                  <Path d="M5 12l5 5L20 7" />
                </Svg>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 50, // Balance the cancel button width
  },
  scrollView: {
    maxHeight: 400,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing['md+'],
    paddingHorizontal: spacing.lg,
    borderRadius: radii.sm,
    marginHorizontal: spacing.sm,
    marginVertical: spacing.xxs,
  },
  optionSelected: {
    backgroundColor: colors.primarySurface,
  },
  optionTextSelected: {
    fontWeight: '600',
  },
});
