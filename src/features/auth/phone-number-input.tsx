import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import CountryPicker, {
  getEmojiFlag,
  type Country,
  type CountryCode,
} from 'react-native-country-picker-modal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

import {
  formatCallingCode,
  getPhonePlaceholder,
  toSelectedCountry,
  type SelectedCountry,
} from './phone';

type PhoneNumberInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  country: SelectedCountry;
  onCountryChange: (country: SelectedCountry) => void;
  onBlur?: () => void;
  error?: boolean;
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
};

const PREFERRED_COUNTRIES: CountryCode[] = ['BD'];

const pickerTheme = {
  primaryColor: '#D62839',
  primaryColorVariant: '#FFF7F8',
  backgroundColor: colors.surface,
  onBackgroundTextColor: colors.textPrimary,
  fontFamily: 'Inter_400Regular',
  fontSize: 16,
  filterPlaceholderTextColor: '#9CA3AF',
};

/**
 * Phone field with a searchable country-code picker. The user types only the
 * local number; the selected calling code is added when the form is submitted.
 */
export function PhoneNumberInput({
  value,
  onChangeText,
  country,
  onCountryChange,
  onBlur,
  error,
  returnKeyType,
  onSubmitEditing,
}: PhoneNumberInputProps) {
  const insets = useSafeAreaInsets();
  const [pickerVisible, setPickerVisible] = useState(false);

  const handleSelect = (selected: Country) => {
    onCountryChange(toSelectedCountry(selected));
    setPickerVisible(false);
  };

  return (
    <View style={[styles.container, error && styles.containerError]}>
      <CountryPicker
        countryCode={country.code}
        visible={pickerVisible}
        withFilter
        withFlag
        withEmoji
        withCallingCode
        preferredCountries={PREFERRED_COUNTRIES}
        onSelect={handleSelect}
        onOpen={() => setPickerVisible(true)}
        onClose={() => setPickerVisible(false)}
        theme={pickerTheme}
        modalInsets={insets}
        renderFlagButton={({ onOpen }) => (
          <Pressable
            onPress={onOpen}
            style={styles.countryButton}
            accessibilityRole="button"
            accessibilityLabel={`Select country code. Current code ${formatCallingCode(country)}`}
          >
            <AppText style={styles.flag}>{getEmojiFlag(country.code)}</AppText>
            <AppText style={styles.callingCode}>{formatCallingCode(country)}</AppText>
            <Svg
              width={14}
              height={14}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64748B"
              strokeWidth={2}
            >
              <Path d="m6 9 6 6 6-6" />
            </Svg>
          </Pressable>
        )}
      />

      <View style={styles.separator} />

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        placeholder={getPhonePlaceholder(country.code)}
        placeholderTextColor="#9CA3AF"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        accessibilityLabel="Phone number"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  containerError: {
    borderColor: '#D62839',
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  flag: {
    fontSize: 18,
    lineHeight: 22,
  },
  callingCode: {
    fontSize: 15,
    fontWeight: '600',
    color: '#172B4D',
  },
  separator: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
  },
  input: {
    flex: 1,
    padding: 0,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: 'Inter_400Regular',
  },
});
