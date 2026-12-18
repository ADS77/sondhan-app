import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from './app-text';
import { BottomSheet } from './bottom-sheet';
import { filterOptions, type PickerOption } from './picker-options';
import { colors, components, radii, spacing, typography } from '@/theme';

const SHEET_HEIGHT_PERCENT = 80;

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

  /** Text in the empty search field */
  searchPlaceholder: string;
};

/**
 * Picker modal for selecting from a searchable list of options.
 *
 * @example
 * <PickerModal
 *   visible={showDistrictPicker}
 *   onClose={() => setShowDistrictPicker(false)}
 *   title="Select District"
 *   searchPlaceholder="Search district"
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
  searchPlaceholder,
}: PickerModalProps<T>) {
  return (
    <BottomSheet visible={visible} onClose={onClose} snapPoint={SHEET_HEIGHT_PERCENT} scrollable={false} style={styles.sheet}>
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

      <SearchableOptions
        options={options}
        selectedValue={selectedValue}
        onSelect={onSelect}
        searchPlaceholder={searchPlaceholder}
      />
    </BottomSheet>
  );
}

type SearchableOptionsProps<T> = Pick<
  PickerModalProps<T>,
  'options' | 'selectedValue' | 'onSelect' | 'searchPlaceholder'
>;

/** Lives inside the sheet, so every opening starts with an empty search. */
function SearchableOptions<T extends string | number>({
  options,
  selectedValue,
  onSelect,
  searchPlaceholder,
}: SearchableOptionsProps<T>) {
  const [query, setQuery] = useState('');

  return (
    <>
      <TextInput
        style={styles.search}
        value={query}
        onChangeText={setQuery}
        placeholder={searchPlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={searchPlaceholder}
        autoCorrect={false}
        returnKeyType="search"
      />
      <FlatList
        style={styles.list}
        data={filterOptions(options, query)}
        keyExtractor={(option) => String(option.value)}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <AppText color="textSecondary" align="center" style={styles.empty} accessibilityLiveRegion="polite">
            Nothing found for “{query.trim()}”. Check the spelling or try a shorter word.
          </AppText>
        }
        renderItem={({ item }) => (
          <OptionRow label={item.label} isSelected={item.value === selectedValue} onPress={() => onSelect(item.value)} />
        )}
      />
    </>
  );
}

function OptionRow({ label, isSelected, onPress }: { label: string; isSelected: boolean; onPress: () => void }) {
  return (
    <Pressable
      style={[styles.option, isSelected && styles.optionSelected]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={label}
    >
      <AppText
        variant="body"
        color={isSelected ? 'primary' : 'textPrimary'}
        style={isSelected && styles.optionTextSelected}
      >
        {label}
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
}

const styles = StyleSheet.create({
  sheet: {
    // Fixed, so the sheet does not jump while searching
    height: `${SHEET_HEIGHT_PERCENT}%`,
  },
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
  search: {
    ...typography.body,
    height: components.input.height,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: components.input.horizontalPadding,
    borderRadius: components.input.radius,
    borderWidth: components.input.borderWidth,
    borderColor: colors.border,
    color: colors.textPrimary,
  },
  list: {
    flexShrink: 1,
  },
  empty: {
    padding: spacing.lg,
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
