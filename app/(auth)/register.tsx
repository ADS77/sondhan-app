import { router } from 'expo-router';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useRegister } from '@/features/auth/use-register';
import { BLOOD_GROUPS } from '@/types/domain';
import { colors, spacing } from '@/theme';

/**
 * 04 Sign Up Screen
 * Design reference: SignUp.dc.html
 *
 * User registration form with personal details, location, and preferences.
 */

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { form, onSubmit, submitting, submitError, clearSubmitError } = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [locationDetected, setLocationDetected] = useState(false);
  const [userType, setUserType] = useState<'donor' | 'requester'>('donor');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const {
    control,
    formState: { errors },
  } = form;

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

      <ScrollView contentContainerStyle={styles.content}>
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
                {BLOOD_GROUPS.map((group) => {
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
            <Pressable style={styles.selectInput} accessibilityRole="button">
              <AppText style={styles.selectText}>14 Mar 1996</AppText>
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
            <Pressable style={styles.selectInput} accessibilityRole="button">
              <AppText style={[styles.selectText, { color: '#64748B' }]}>Select</AppText>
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
            onPress={() => setLocationDetected(true)}
            accessibilityRole="button"
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#B01E2E" strokeWidth={1.8}>
              <Circle cx="12" cy="12" r="7" />
              <Circle cx="12" cy="12" r="2.5" />
              <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </Svg>
            <AppText style={styles.locationButtonText}>Use my current location</AppText>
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
              <AppText style={styles.locationCardText}>Road 7, Dhanmondi, Dhaka 1205</AppText>
              <AppText style={styles.locationCardHint}>
                Accuracy ±40 m · Only your area is shown to others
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
              District <AppText style={styles.optional}>(optional)</AppText>
            </AppText>
            <Pressable style={styles.selectInput} accessibilityRole="button">
              <AppText style={styles.selectText}>Dhaka</AppText>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m6 9 6 6 6-6" />
              </Svg>
            </Pressable>
          </View>

          <Controller
            control={control}
            name="city"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <AppText style={styles.label}>
                  City <AppText style={styles.required}>*</AppText>
                </AppText>
                <TextInput
                  style={[styles.input, errors.city && styles.inputError]}
                  placeholder="Dhaka"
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
                {errors.city ? (
                  <AppText style={styles.errorText}>{errors.city.message}</AppText>
                ) : null}
              </View>
            )}
          />
        </View>

        {/* Area */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.label}>
            Area <AppText style={styles.required}>*</AppText>
          </AppText>
          <Pressable style={styles.selectInput} accessibilityRole="button">
            <AppText style={styles.selectText}>Dhanmondi</AppText>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
              <Path d="m6 9 6 6 6-6" />
            </Svg>
          </Pressable>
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
          onPress={onSubmit}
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
          <AppText style={styles.footerText}>
            Already registered?{' '}
            <Pressable
              onPress={() => router.push('/login' as any)}
              accessibilityRole="link"
            >
              <AppText style={styles.linkInline}>Log in</AppText>
            </Pressable>
          </AppText>
        </View>
      </ScrollView>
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
    marginLeft: -44, // Offset back button to center title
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
  selectText: {
    fontSize: 15,
    color: colors.textPrimary,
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
  footerText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
