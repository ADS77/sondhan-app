import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import {
  AppHeader,
  AppText,
  PrimaryButton,
  SegmentedControl,
} from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { PasswordHint } from '@/features/auth/password-hint';
import { useRegister } from '@/features/auth/use-register';
import { DEFAULT_COUNTRY, type SelectedCountry } from '@/features/auth/phone';
import { PhoneNumberInput } from '@/features/auth/phone-number-input';
import { PlaceFields } from '@/features/location/place-fields';
import { BLOOD_GROUPS } from '@/types/domain';
import { colors, components, radii, spacing, typography } from '@/theme';

/**
 * 04 Sign Up Screen
 * Design reference: SignUp.dc.html
 *
 * User registration form with personal details, location, and preferences.
 */

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const [country, setCountry] = useState<SelectedCountry>(DEFAULT_COUNTRY);
  const {
    form,
    onSubmit,
    submitting,
    submitError,
    clearSubmitError,
    place,
    placeErrors,
    address,
    setAddress,
    userType,
    setUserType,
  } = useRegister(country.code);

  // Password visibility is always hidden (no toggle UI implemented yet)
  const showPassword = false;
  const showConfirmPassword = false;
  const [termsAccepted, setTermsAccepted] = useState(false);
  const toggleTerms = () => setTermsAccepted((accepted) => !accepted);

  const {
    control,
    formState: { errors },
  } = form;
  const password = useWatch({ control, name: 'password' });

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
          email and address are never shown publicly.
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
                You can also use it to log in.
              </AppText>
              {errors.phone ? (
                <AppText style={styles.errorText}>{errors.phone.message}</AppText>
              ) : null}
            </View>
          )}
        />

        {/* Email */}
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.fieldContainer}>
              <AppText style={styles.label}>
                Email <AppText style={styles.required}>*</AppText>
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
              <AppText style={styles.helpText}>
                We&apos;ll send a one-time code to this address.
              </AppText>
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
        <PasswordHint password={password} hasError={!!errors.password} />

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
                Not sure? Ask a clinic or blood bank for a quick test first.
              </AppText>
              {errors.bloodGroup ? (
                <AppText style={styles.errorText}>{errors.bloodGroup.message}</AppText>
              ) : null}
            </View>
          )}
        />

        {/* Divider */}
        <View style={styles.divider} />

        {/* Location section header */}
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Your location</AppText>
          <AppText style={styles.sectionSubtitle}>Used for approximate distance only</AppText>
        </View>

        <PlaceFields
          value={place}
          detectLabel="Use my current location"
          detectedText="Using the position of your phone."
          errors={placeErrors}
        />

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

        {/* The links are outside the checkbox, so screen readers can reach them */}
        <View style={styles.checkboxRow}>
          <Pressable
            onPress={toggleTerms}
            hitSlop={12}
            accessibilityRole="checkbox"
            accessibilityLabel="I am at least 18 years old and agree to the Terms of Use and Privacy Policy"
            accessibilityState={{ checked: termsAccepted }}
            style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}
          >
            {termsAccepted && (
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                <Path d="M5 12l5 5L20 7" />
              </Svg>
            )}
          </Pressable>
          <AppText style={styles.checkboxText} onPress={toggleTerms}>
            I am at least 18 years old. I agree to the{' '}
            <AppText style={styles.linkInline} accessibilityRole="link" onPress={() => router.push('/terms')}>
              Terms of Use
            </AppText>{' '}
            and{' '}
            <AppText style={styles.linkInline} accessibilityRole="link" onPress={() => router.push('/privacy-policy')}>
              Privacy Policy
            </AppText>
            , including the use of my blood group to match donors.
          </AppText>
        </View>

        {submitError && (
          <AppText variant="body" color="error" align="center">
            {submitError}
          </AppText>
        )}

        {/* Create account button */}
        <PrimaryButton
          label={submitting ? 'Creating account...' : 'Create account'}
          onPress={onSubmit}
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
});
