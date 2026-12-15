import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller } from 'react-hook-form';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import {
  AppHeader,
  AppText,
  PickerModal,
  PrimaryButton,
  SegmentedControl,
} from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useRegister } from '@/features/auth/use-register';
import { DEFAULT_COUNTRY, type SelectedCountry } from '@/features/auth/phone';
import { PhoneNumberInput } from '@/features/auth/phone-number-input';
import { useLocation } from '@/hooks/use-location';
import { getDistrictNames, getCitiesByDistrict, GENDERS, type Gender } from '@/data/bangladesh-locations';
import { BLOOD_GROUPS } from '@/types/domain';
import { colors, components, radii, spacing, typography } from '@/theme';

/**
 * 04 Sign Up Screen
 * Design reference: SignUp.dc.html
 *
 * User registration form with personal details, location, and preferences.
 */

const districts = getDistrictNames();

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const [country, setCountry] = useState<SelectedCountry>(DEFAULT_COUNTRY);
  const { form, onSubmit, submitting, submitError, clearSubmitError } = useRegister(country.code);
  const { location, requestLocation, isLoading: isLocationLoading } = useLocation(false);

  // Password visibility is always hidden (no toggle UI implemented yet)
  const showPassword = false;
  const showConfirmPassword = false;
  const [userType, setUserType] = useState<'donor' | 'requester'>('donor');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Date of birth
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Gender
  const [gender, setGender] = useState<Gender | null>(null);
  const [showGenderPicker, setShowGenderPicker] = useState(false);

  // Location
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [address, setAddress] = useState('');
  const [locationDetected, setLocationDetected] = useState(false);

  const cities = useMemo(() => district ? getCitiesByDistrict(district) : [], [district]);

  const {
    control,
    formState: { errors },
    setValue,
  } = form;

  // Update form when location is detected
  useEffect(() => {
    if (!location) return;

    // Defer state updates to avoid calling setState synchronously in effect
    const timeoutId = setTimeout(() => {
      setLocationDetected(true);
      if (location.district) {
        setDistrict(location.district);
      }
      if (location.city) {
        setCity(location.city);
        setValue('city', location.city);
      }
      if (location.address) {
        setAddress(location.address);
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [location, setValue]);

  // Reset city when district changes
  useEffect(() => {
    if (!(district && cities.length > 0 && !cities.includes(city))) return;

    // Defer state update to avoid calling setState synchronously in effect
    const timeoutId = setTimeout(() => {
      setCity('');
      setValue('city', '');
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [district, cities, city, setValue]);

  const handleDetectLocation = useCallback(async () => {
    await requestLocation();
  }, [requestLocation]);

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDateOfBirth(selectedDate);
    }
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return 'Select';
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() - 18); // Must be 18+

  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 100);

  return (
    <View style={styles.container}>
      {/* Header with step indicator */}
      <AppHeader
        title="Create account"
        backAction="back"
        rightAction={
          <AppText variant="bodySmall" color="textSecondary" style={styles.stepIndicator}>
            Step 1 of 2
          </AppText>
        }
      />

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
        {/* Required fields notice */}
        <AppText style={styles.notice}>
          Fields marked <AppText style={styles.required}>*</AppText> are required. Your phone,
          email, birth date and address are never shown publicly.
        </AppText>

        {/* First and Last Name in 2-column grid */}
        <View style={styles.twoColumnGrid}>
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <AppText style={styles.label}>
                  First name <AppText style={styles.required}>*</AppText>
                </AppText>
                <TextInput
                  style={[styles.input, errors.firstName && styles.inputError]}
                  placeholder="Farhana"
                  placeholderTextColor="#9CA3AF"
                  value={value}
                  onChangeText={(text) => {
                    clearSubmitError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
                {errors.firstName ? (
                  <AppText style={styles.errorText}>{errors.firstName.message}</AppText>
                ) : null}
              </View>
            )}
          />
          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <AppText style={styles.label}>
                  Last name <AppText style={styles.required}>*</AppText>
                </AppText>
                <TextInput
                  style={[styles.input, errors.lastName && styles.inputError]}
                  placeholder="Akter"
                  placeholderTextColor="#9CA3AF"
                  value={value}
                  onChangeText={(text) => {
                    clearSubmitError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
                {errors.lastName ? (
                  <AppText style={styles.errorText}>{errors.lastName.message}</AppText>
                ) : null}
              </View>
            )}
          />
        </View>

        {/* Phone number */}
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.fieldContainer}>
              <AppText style={styles.label}>
                Phone number <AppText style={styles.required}>*</AppText>
              </AppText>
              <PhoneNumberInput
                value={value}
                onChangeText={(text) => {
                  clearSubmitError();
                  onChange(text);
                }}
                onBlur={onBlur}
                country={country}
                onCountryChange={setCountry}
                error={Boolean(errors.phone)}
              />
              <AppText style={styles.helpText}>
                We&apos;ll send a one-time code to verify this number.
              </AppText>
              {errors.phone ? (
                <AppText style={styles.errorText}>{errors.phone.message}</AppText>
              ) : null}
            </View>
          )}
        />

        {/* Email (optional) */}
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.fieldContainer}>
              <AppText style={styles.label}>
                Email <AppText style={styles.optional}>(optional)</AppText>
              </AppText>
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                value={value}
                onChangeText={(text) => {
                  clearSubmitError();
                  onChange(text);
                }}
                onBlur={onBlur}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="next"
              />
              {errors.email ? (
                <AppText style={styles.errorText}>{errors.email.message}</AppText>
              ) : null}
            </View>
          )}
        />

        {/* Password fields in 2-column grid */}
        <View style={styles.twoColumnGrid}>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <AppText style={styles.label}>
                  Password <AppText style={styles.required}>*</AppText>
                </AppText>
                <TextInput
                  style={[styles.input, errors.password && styles.inputError]}
                  placeholder="••••••"
                  placeholderTextColor="#9CA3AF"
                  value={value}
                  onChangeText={(text) => {
                    clearSubmitError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="next"
                />
                {errors.password ? (
                  <AppText style={styles.errorText}>{errors.password.message}</AppText>
                ) : null}
              </View>
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <AppText style={styles.label}>
                  Confirm <AppText style={styles.required}>*</AppText>
                </AppText>
                <TextInput
                  style={[styles.input, errors.confirmPassword && styles.inputError]}
                  placeholder="••••••"
                  placeholderTextColor="#9CA3AF"
                  value={value}
                  onChangeText={(text) => {
                    clearSubmitError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  returnKeyType="next"
                />
                {errors.confirmPassword ? (
                  <AppText style={styles.errorText}>{errors.confirmPassword.message}</AppText>
                ) : null}
              </View>
            )}
          />
        </View>

        {/* Blood group selector */}
        <Controller
          control={control}
          name="bloodGroup"
          render={({ field: { onChange, value } }) => (
            <View style={styles.fieldContainer}>
              <AppText style={styles.label}>
                Blood group <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.bloodGroupGrid}>
                {BLOOD_GROUPS.filter((g) => g !== 'UNKNOWN').map((group) => {
                  const isSelected = value === group;
                  return (
                    <Pressable
                      key={group}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() => {
                        clearSubmitError();
                        onChange(group);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <AppText
                        style={[
                          styles.chipText,
                          isSelected && styles.chipTextSelected,
                        ]}
                      >
                        {formatBloodGroup(group)}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
              <AppText style={styles.helpText}>
                Not sure? Choose later from your profile.
              </AppText>
              {errors.bloodGroup ? (
                <AppText style={styles.errorText}>{errors.bloodGroup.message}</AppText>
              ) : null}
            </View>
          )}
        />

        {/* Date of birth and Gender in 2-column grid */}
        <View style={styles.twoColumnGrid}>
          <View style={[styles.fieldContainer, { flex: 1 }]}>
            <AppText style={styles.label}>
              Date of birth <AppText style={styles.required}>*</AppText>
            </AppText>
            <Pressable
              style={[styles.selectInput, !dateOfBirth && styles.selectInputPlaceholder]}
              onPress={() => setShowDatePicker(true)}
              accessibilityRole="button"
            >
              <AppText style={[styles.selectText, !dateOfBirth && styles.placeholderText]}>
                {formatDate(dateOfBirth)}
              </AppText>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Rect x="3" y="5" width="18" height="16" rx="2" />
                <Path d="M3 10h18M8 3v4M16 3v4" />
              </Svg>
            </Pressable>
          </View>

          <View style={[styles.fieldContainer, { flex: 1 }]}>
            <AppText style={styles.label}>
              Gender <AppText style={styles.optional}>(optional)</AppText>
            </AppText>
            <Pressable
              style={styles.selectInput}
              onPress={() => setShowGenderPicker(true)}
              accessibilityRole="button"
            >
              <AppText style={[styles.selectText, !gender && styles.placeholderText]}>
                {gender ? GENDERS.find((g) => g.value === gender)?.label : 'Select'}
              </AppText>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m6 9 6 6 6-6" />
              </Svg>
            </Pressable>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Location section header */}
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Your location</AppText>
          <AppText style={styles.sectionSubtitle}>Used for approximate distance only</AppText>
        </View>

        {/* Location detection button or detected card */}
        {!locationDetected ? (
          <Pressable
            style={styles.locationButton}
            onPress={handleDetectLocation}
            disabled={isLocationLoading}
            accessibilityRole="button"
          >
            {isLocationLoading ? (
              <ActivityIndicator size="small" color="#B01E2E" />
            ) : (
              <>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#B01E2E" strokeWidth={1.8}>
                  <Circle cx="12" cy="12" r="7" />
                  <Circle cx="12" cy="12" r="2.5" />
                  <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                </Svg>
                <AppText style={styles.locationButtonText}>Use my current location</AppText>
              </>
            )}
          </Pressable>
        ) : (
          <View style={styles.locationCard}>
            <View style={styles.locationIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#1E7A4C" strokeWidth={1.8}>
                <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                <Circle cx="12" cy="10" r="2.5" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.locationCardTitle}>Location detected</AppText>
              <AppText style={styles.locationCardText}>
                {[city, district].filter(Boolean).join(', ') || 'Location found'}
              </AppText>
              <AppText style={styles.locationCardHint}>
                Only your area is shown to others
              </AppText>
            </View>
            <Pressable
              style={styles.locationEditButton}
              onPress={() => setLocationDetected(false)}
              accessibilityRole="button"
            >
              <AppText style={styles.locationEditText}>Edit</AppText>
            </Pressable>
          </View>
        )}

        {/* District and City in 2-column grid */}
        <View style={styles.twoColumnGrid}>
          <View style={[styles.fieldContainer, { flex: 1 }]}>
            <AppText style={styles.label}>
              District <AppText style={styles.required}>*</AppText>
            </AppText>
            <Pressable
              style={styles.selectInput}
              onPress={() => setShowDistrictPicker(true)}
              accessibilityRole="button"
            >
              <AppText style={[styles.selectText, !district && styles.placeholderText]}>
                {district || 'Select'}
              </AppText>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m6 9 6 6 6-6" />
              </Svg>
            </Pressable>
          </View>

          <View style={[styles.fieldContainer, { flex: 1 }]}>
            <AppText style={styles.label}>
              City/Upazila <AppText style={styles.required}>*</AppText>
            </AppText>
            <Pressable
              style={[styles.selectInput, !district && styles.selectInputDisabled]}
              onPress={() => district && setShowCityPicker(true)}
              disabled={!district}
              accessibilityRole="button"
            >
              <AppText style={[styles.selectText, !city && styles.placeholderText]}>
                {city || (district ? 'Select' : 'Select district first')}
              </AppText>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m6 9 6 6 6-6" />
              </Svg>
            </Pressable>
          </View>
        </View>

        {/* Address (optional) */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.label}>
            Address <AppText style={styles.optional}>(optional · private)</AppText>
          </AppText>
          <TextInput
            style={styles.input}
            placeholder="House, road"
            placeholderTextColor="#9CA3AF"
            value={address}
            onChangeText={setAddress}
            returnKeyType="next"
          />
        </View>

        {/* User type segmented control */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.label}>
            How will you use Sondhan? <AppText style={styles.required}>*</AppText>
          </AppText>
          <SegmentedControl
            options={[
              { value: 'donor', label: 'I can donate' },
              { value: 'requester', label: 'Request only' },
            ]}
            value={userType}
            onChange={setUserType}
          />
          <AppText variant="bodySmall" color="textSecondary">
            You can turn donor availability on or off anytime.
          </AppText>
        </View>

        {/* Terms and conditions checkbox */}
        <Pressable
          style={styles.checkboxRow}
          onPress={() => setTermsAccepted(!termsAccepted)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: termsAccepted }}
        >
          <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
            {termsAccepted && (
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                <Path d="M5 12l5 5L20 7" />
              </Svg>
            )}
          </View>
          <AppText style={styles.checkboxText}>
            I agree to the <AppText style={styles.linkInline}>Terms</AppText> and{' '}
            <AppText style={styles.linkInline}>Privacy Policy</AppText>, and understand my
            contact details are shared only when I choose.
          </AppText>
        </Pressable>

        {submitError && (
          <AppText variant="body" color="error" align="center">
            {submitError}
          </AppText>
        )}

        {/* Create account button */}
        <PrimaryButton
          label={submitting ? 'Creating account...' : 'Create account'}
          onPress={() => {
            setValue('city', city);
            onSubmit();
          }}
          loading={submitting}
          disabled={!termsAccepted || submitting}
          fullWidth
        />

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <AppText style={styles.footerText}>Already registered? </AppText>
            <Pressable
              onPress={() => router.push('/login' as any)}
              accessibilityRole="link"
            >
              <AppText style={styles.linkInline}>Log in</AppText>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        Platform.OS === 'ios' ? (
          <Modal visible transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.pickerModal}>
                <View style={styles.pickerHeader}>
                  <Pressable onPress={() => setShowDatePicker(false)}>
                    <AppText style={styles.pickerCancel}>Cancel</AppText>
                  </Pressable>
                  <AppText style={styles.pickerTitle}>Date of Birth</AppText>
                  <Pressable onPress={() => setShowDatePicker(false)}>
                    <AppText style={styles.pickerDone}>Done</AppText>
                  </Pressable>
                </View>
                <DateTimePicker
                  value={dateOfBirth || maxDate}
                  mode="date"
                  display="spinner"
                  maximumDate={maxDate}
                  minimumDate={minDate}
                  onChange={handleDateChange}
                  style={styles.datePicker}
                />
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={dateOfBirth || maxDate}
            mode="date"
            display="default"
            maximumDate={maxDate}
            minimumDate={minDate}
            onChange={handleDateChange}
          />
        )
      )}

      {/* Gender Picker Modal */}
      <PickerModal
        visible={showGenderPicker}
        onClose={() => setShowGenderPicker(false)}
        title="Select Gender"
        options={GENDERS.map((g) => ({ value: g.value, label: g.label }))}
        selectedValue={gender}
        onSelect={(value) => {
          setGender(value);
          setShowGenderPicker(false);
        }}
        snapPoint={40}
      />

      {/* District Picker Modal */}
      <PickerModal
        visible={showDistrictPicker}
        onClose={() => setShowDistrictPicker(false)}
        title="Select District"
        options={districts.map((d) => ({ value: d, label: d }))}
        selectedValue={district || null}
        onSelect={(value) => {
          setDistrict(value);
          setShowDistrictPicker(false);
        }}
        snapPoint={60}
      />

      {/* City Picker Modal */}
      <PickerModal
        visible={showCityPicker}
        onClose={() => setShowCityPicker(false)}
        title="Select City/Upazila"
        options={cities.map((c) => ({ value: c, label: c }))}
        selectedValue={city || null}
        onSelect={(value) => {
          setCity(value);
          setValue('city', value);
          setShowCityPicker(false);
        }}
        snapPoint={60}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  stepIndicator: {
    fontWeight: '600',
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: spacing.xs,
    backgroundColor: colors.background,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  progressFill: {
    width: '50%',
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing['base+'],
  },
  notice: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  required: {
    color: colors.primary,
    fontWeight: '700',
  },
  optional: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  fieldContainer: {
    gap: spacing['xs+'],
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  input: {
    height: components.input.height,
    borderRadius: components.input.radius,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: components.input.horizontalPadding,
    ...typography.body,
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: colors.error,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    minWidth: '22%',
    height: components.touchTarget.comfortable,
    borderRadius: radii.md,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.h3,
    color: colors.navy,
  },
  chipTextSelected: {
    color: colors.textInverse,
  },
  selectInput: {
    height: components.input.height,
    borderRadius: components.input.radius,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: components.input.horizontalPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectInputPlaceholder: {},
  selectInputDisabled: {
    backgroundColor: colors.background,
  },
  selectText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  placeholderText: {
    color: colors.textMuted,
  },
  divider: {
    height: components.border.default,
    backgroundColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.navy,
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  locationButton: {
    height: components.input.height,
    borderRadius: components.input.radius,
    backgroundColor: colors.primarySurface,
    borderWidth: components.border.thick,
    borderStyle: 'dashed',
    borderColor: colors.primaryMuted,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['sm+'],
  },
  locationButtonText: {
    ...typography.button,
    color: colors.primaryDark,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.base,
    borderRadius: radii.lg,
    borderWidth: components.border.default,
    borderColor: colors.successMuted,
    backgroundColor: colors.successSurface,
  },
  locationIcon: {
    width: components.iconButton.default,
    height: components.iconButton.default,
    borderRadius: radii.sm,
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationCardTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  locationCardText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  locationCardHint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  locationEditButton: {
    height: components.touchTarget.min,
    paddingHorizontal: components.input.horizontalPadding,
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationEditText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radii.xs,
    borderWidth: components.border.thick,
    borderColor: colors.textMuted,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxText: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  linkInline: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.primary,
  },
  helpText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  // Date picker modal styles (iOS only)
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  pickerModal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: components.modal.radius,
    borderTopRightRadius: components.modal.radius,
    paddingBottom: spacing.xxl,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
    borderBottomWidth: components.border.default,
    borderBottomColor: colors.border,
  },
  pickerTitle: {
    ...typography.h3,
    color: colors.navy,
  },
  pickerCancel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  pickerDone: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  datePicker: {
    height: 200,
  },
});
