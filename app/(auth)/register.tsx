import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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

import { AppText } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useRegister } from '@/features/auth/use-register';
import { useLocation } from '@/hooks/use-location';
import { getDistrictNames, getCitiesByDistrict, GENDERS, type Gender } from '@/data/bangladesh-locations';
import { BLOOD_GROUPS } from '@/types/domain';
import { colors } from '@/theme';

/**
 * 04 Sign Up Screen
 * Design reference: SignUp.dc.html
 *
 * User registration form with personal details, location, and preferences.
 */

const districts = getDistrictNames();

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { form, onSubmit, submitting, submitError, clearSubmitError } = useRegister();
  const { location, requestLocation, isLoading: isLocationLoading } = useLocation(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  const cities = district ? getCitiesByDistrict(district) : [];

  const {
    control,
    formState: { errors },
    setValue,
  } = form;

  // Update form when location is detected
  useEffect(() => {
    if (location) {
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
    }
  }, [location, setValue]);

  // Reset city when district changes
  useEffect(() => {
    if (district && cities.length > 0 && !cities.includes(city)) {
      setCity('');
      setValue('city', '');
    }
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
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>

        <AppText style={styles.headerTitle}>Create account</AppText>

        <AppText style={styles.stepIndicator}>Step 1 of 2</AppText>
      </View>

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
              <View style={[styles.phoneInput, errors.phone && styles.inputError]}>
                <AppText style={styles.phonePrefix}>+880</AppText>
                <View style={styles.phoneSeparator} />
                <TextInput
                  style={styles.phoneInputText}
                  placeholder="1712-345678"
                  placeholderTextColor="#9CA3AF"
                  value={value}
                  onChangeText={(text) => {
                    clearSubmitError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  keyboardType="phone-pad"
                  returnKeyType="next"
                />
              </View>
              <AppText style={styles.helpText}>
                We'll send a one-time code to verify this number.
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
          <View style={styles.segmentedControl}>
            <Pressable
              style={[
                styles.segment,
                userType === 'donor' && styles.segmentSelected,
              ]}
              onPress={() => setUserType('donor')}
              accessibilityRole="button"
              accessibilityState={{ selected: userType === 'donor' }}
            >
              <AppText
                style={[
                  styles.segmentText,
                  userType === 'donor' && styles.segmentTextSelected,
                ]}
              >
                I can donate
              </AppText>
            </Pressable>
            <Pressable
              style={[
                styles.segment,
                userType === 'requester' && styles.segmentSelected,
              ]}
              onPress={() => setUserType('requester')}
              accessibilityRole="button"
              accessibilityState={{ selected: userType === 'requester' }}
            >
              <AppText
                style={[
                  styles.segmentText,
                  userType === 'requester' && styles.segmentTextSelected,
                ]}
              >
                Request only
              </AppText>
            </Pressable>
          </View>
          <AppText style={styles.helpText}>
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

        {submitError ? (
          <AppText style={styles.submitError}>{submitError}</AppText>
        ) : null}

        {/* Create account button */}
        <Pressable
          style={[styles.primaryButton, (!termsAccepted || submitting) && styles.buttonDisabled]}
          onPress={() => {
            // Set city in form before submit
            setValue('city', city);
            onSubmit();
          }}
          disabled={!termsAccepted || submitting}
          accessibilityRole="button"
          accessibilityLabel="Create account"
        >
          <AppText style={styles.primaryButtonText}>
            {submitting ? 'Creating account...' : 'Create account'}
          </AppText>
        </Pressable>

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
      <Modal visible={showGenderPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModal}>
            <View style={styles.pickerHeader}>
              <Pressable onPress={() => setShowGenderPicker(false)}>
                <AppText style={styles.pickerCancel}>Cancel</AppText>
              </Pressable>
              <AppText style={styles.pickerTitle}>Select Gender</AppText>
              <View style={{ width: 50 }} />
            </View>
            <View style={styles.pickerOptions}>
              {GENDERS.map((g) => (
                <Pressable
                  key={g.value}
                  style={[styles.pickerOption, gender === g.value && styles.pickerOptionSelected]}
                  onPress={() => {
                    setGender(g.value);
                    setShowGenderPicker(false);
                  }}
                >
                  <AppText style={[styles.pickerOptionText, gender === g.value && styles.pickerOptionTextSelected]}>
                    {g.label}
                  </AppText>
                  {gender === g.value && (
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#D62839" strokeWidth={2}>
                      <Path d="M5 12l5 5L20 7" />
                    </Svg>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* District Picker Modal */}
      <Modal visible={showDistrictPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.pickerModal, styles.listPickerModal]}>
            <View style={styles.pickerHeader}>
              <Pressable onPress={() => setShowDistrictPicker(false)}>
                <AppText style={styles.pickerCancel}>Cancel</AppText>
              </Pressable>
              <AppText style={styles.pickerTitle}>Select District</AppText>
              <View style={{ width: 50 }} />
            </View>
            <ScrollView style={styles.pickerScrollView}>
              {districts.map((d) => (
                <Pressable
                  key={d}
                  style={[styles.pickerOption, district === d && styles.pickerOptionSelected]}
                  onPress={() => {
                    setDistrict(d);
                    setShowDistrictPicker(false);
                  }}
                >
                  <AppText style={[styles.pickerOptionText, district === d && styles.pickerOptionTextSelected]}>
                    {d}
                  </AppText>
                  {district === d && (
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#D62839" strokeWidth={2}>
                      <Path d="M5 12l5 5L20 7" />
                    </Svg>
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* City Picker Modal */}
      <Modal visible={showCityPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.pickerModal, styles.listPickerModal]}>
            <View style={styles.pickerHeader}>
              <Pressable onPress={() => setShowCityPicker(false)}>
                <AppText style={styles.pickerCancel}>Cancel</AppText>
              </Pressable>
              <AppText style={styles.pickerTitle}>Select City/Upazila</AppText>
              <View style={{ width: 50 }} />
            </View>
            <ScrollView style={styles.pickerScrollView}>
              {cities.map((c) => (
                <Pressable
                  key={c}
                  style={[styles.pickerOption, city === c && styles.pickerOptionSelected]}
                  onPress={() => {
                    setCity(c);
                    setValue('city', c);
                    setShowCityPicker(false);
                  }}
                >
                  <AppText style={[styles.pickerOptionText, city === c && styles.pickerOptionTextSelected]}>
                    {c}
                  </AppText>
                  {city === c && (
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#D62839" strokeWidth={2}>
                      <Path d="M5 12l5 5L20 7" />
                    </Svg>
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    minHeight: 64,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: colors.navy,
    textAlign: 'center',
    marginLeft: -44,
  },
  stepIndicator: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    paddingRight: 12,
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    width: '50%',
    height: '100%',
    backgroundColor: '#D62839',
    borderRadius: 99,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 18,
  },
  notice: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  required: {
    color: '#D62839',
    fontWeight: '700',
  },
  optional: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  fieldContainer: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: 'Inter_400Regular',
  },
  inputError: {
    borderColor: '#D62839',
  },
  phoneInput: {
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
  phonePrefix: {
    fontSize: 15,
    fontWeight: '600',
    color: '#172B4D',
  },
  phoneSeparator: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
  },
  phoneInputText: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: 'Inter_400Regular',
  },
  twoColumnGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flex: 1,
    minWidth: '22%',
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: '#D62839',
    borderColor: '#D62839',
  },
  chipText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.navy,
  },
  chipTextSelected: {
    color: colors.surface,
  },
  selectInput: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectInputPlaceholder: {},
  selectInputDisabled: {
    backgroundColor: '#F8FAFC',
  },
  selectText: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    lineHeight: 24,
    color: colors.navy,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  locationButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FDECEE',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#F3B5BC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  locationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B01E2E',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BFE3CF',
    backgroundColor: '#F3FAF6',
  },
  locationIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E6F5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationCardTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  locationCardText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  locationCardHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  locationEditButton: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationEditText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D62839',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#EEF2F6',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentSelected: {
    backgroundColor: colors.surface,
    shadowColor: 'rgba(15,23,42,0.1)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentTextSelected: {
    color: colors.navy,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#D62839',
    borderColor: '#D62839',
  },
  checkboxText: {
    flex: 1,
    fontSize: 13,
    color: '#1F2937',
  },
  linkInline: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D62839',
  },
  helpText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: 12,
    color: '#B01E2E',
    fontWeight: '500',
  },
  submitError: {
    fontSize: 14,
    color: '#B01E2E',
    textAlign: 'center',
  },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  footer: {
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  pickerModal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
  },
  listPickerModal: {
    maxHeight: '60%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  pickerCancel: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  pickerDone: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D62839',
  },
  datePicker: {
    height: 200,
  },
  pickerOptions: {
    padding: 8,
  },
  pickerScrollView: {
    maxHeight: 400,
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  pickerOptionSelected: {
    backgroundColor: '#FFF7F8',
  },
  pickerOptionText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  pickerOptionTextSelected: {
    fontWeight: '600',
    color: '#D62839',
  },
});
