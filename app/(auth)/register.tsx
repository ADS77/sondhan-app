import { router } from 'expo-router';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppInput,
  AppText,
  FormError,
  PrimaryButton,
  ScreenContainer,
} from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useRegister } from '@/features/auth/use-register';
import { BLOOD_GROUPS } from '@/types/domain';
import { colors, spacing } from '@/theme';

export default function RegisterScreen() {
  const { form, onSubmit, submitting, submitError, clearSubmitError } = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    control,
    formState: { errors },
  } = form;

  return (
    <ScreenContainer scroll contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <AppText variant="display" color="primary">
          Sondhan
        </AppText>
        <AppText variant="h1">Create account</AppText>
        <AppText variant="body" color="textSecondary">
          Join the community of blood donors helping save lives.
        </AppText>
      </View>

      <AppCard style={styles.form}>
        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="First name"
                  placeholder="John"
                  value={value}
                  onChangeText={(next) => {
                    clearSubmitError();
                    onChange(next);
                  }}
                  onBlur={onBlur}
                  error={errors.firstName?.message}
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="given-name"
                  textContentType="givenName"
                  returnKeyType="next"
                />
              )}
            />
          </View>

          <View style={styles.halfWidth}>
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Last name"
                  placeholder="Doe"
                  value={value}
                  onChangeText={(next) => {
                    clearSubmitError();
                    onChange(next);
                  }}
                  onBlur={onBlur}
                  error={errors.lastName?.message}
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="family-name"
                  textContentType="familyName"
                  returnKeyType="next"
                />
              )}
            />
          </View>
        </View>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Email"
              placeholder="you@example.com"
              value={value}
              onChangeText={(next) => {
                clearSubmitError();
                onChange(next);
              }}
              onBlur={onBlur}
              error={errors.email?.message}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              returnKeyType="next"
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Phone"
              placeholder="+8801700000000"
              value={value}
              onChangeText={(next) => {
                clearSubmitError();
                onChange(next);
              }}
              onBlur={onBlur}
              error={errors.phone?.message}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="tel"
              textContentType="telephoneNumber"
              keyboardType="phone-pad"
              returnKeyType="next"
            />
          )}
        />

        <Controller
          control={control}
          name="city"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="City"
              placeholder="Dhaka"
              value={value}
              onChangeText={(next) => {
                clearSubmitError();
                onChange(next);
              }}
              onBlur={onBlur}
              error={errors.city?.message}
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="street-address"
              textContentType="addressCity"
              returnKeyType="next"
            />
          )}
        />

        <Controller
          control={control}
          name="bloodGroup"
          render={({ field: { onChange, value } }) => (
            <View style={styles.bloodGroupContainer}>
              <AppText variant="body" color="textSecondary">
                Blood group
              </AppText>
              <View style={styles.bloodGroupGrid}>
                {BLOOD_GROUPS.map((group) => {
                  const isSelected = value === group;
                  return (
                    <Pressable
                      key={group}
                      accessibilityRole="button"
                      accessibilityLabel={`Blood group ${formatBloodGroup(group)}`}
                      accessibilityState={{ selected: isSelected }}
                      style={[
                        styles.bloodGroupButton,
                        isSelected && styles.bloodGroupButtonSelected,
                      ]}
                      onPress={() => {
                        clearSubmitError();
                        onChange(group);
                      }}
                    >
                      <AppText
                        variant="body"
                        color={isSelected ? 'surface' : 'textPrimary'}
                        style={styles.bloodGroupText}
                      >
                        {formatBloodGroup(group)}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
              {errors.bloodGroup ? (
                <AppText
                  variant="bodySmall"
                  color="error"
                  style={styles.errorText}
                  accessibilityLiveRegion="polite"
                >
                  {errors.bloodGroup.message}
                </AppText>
              ) : null}
            </View>
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Password"
              placeholder="Create a strong password"
              value={value}
              onChangeText={(next) => {
                clearSubmitError();
                onChange(next);
              }}
              onBlur={onBlur}
              error={errors.password?.message}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              rightAccessory={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  hitSlop={spacing.sm}
                  onPress={() => setShowPassword((visible) => !visible)}
                >
                  <AppText variant="label" color="primary">
                    {showPassword ? 'Hide' : 'Show'}
                  </AppText>
                </Pressable>
              }
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Confirm password"
              placeholder="Re-enter your password"
              value={value}
              onChangeText={(next) => {
                clearSubmitError();
                onChange(next);
              }}
              onBlur={onBlur}
              error={errors.confirmPassword?.message}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={() => void onSubmit()}
              rightAccessory={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword ? 'Hide password' : 'Show password'
                  }
                  hitSlop={spacing.sm}
                  onPress={() => setShowConfirmPassword((visible) => !visible)}
                >
                  <AppText variant="label" color="primary">
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </AppText>
                </Pressable>
              }
            />
          )}
        />

        {submitError ? <FormError message={submitError} /> : null}

        <PrimaryButton
          label="Create account"
          onPress={onSubmit}
          loading={submitting}
          fullWidth
        />
      </AppCard>

      <View style={styles.footer}>
        <AppText variant="body" color="textSecondary" align="center">
          {"Already have an account? "}
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/login' as any)}
            hitSlop={spacing.sm}
          >
            <AppText variant="body" color="primary">
              Sign in
            </AppText>
          </Pressable>
        </AppText>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.xl,
    paddingVertical: spacing.xl,
  },
  header: {
    gap: spacing.sm,
  },
  form: {
    gap: spacing.base,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfWidth: {
    flex: 1,
  },
  bloodGroupContainer: {
    gap: spacing.xs,
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  bloodGroupButton: {
    minWidth: 60,
    height: 44,
    paddingHorizontal: spacing.base,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bloodGroupButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  bloodGroupText: {
    fontWeight: '600',
  },
  errorText: {
    paddingHorizontal: spacing.xs,
  },
  footer: {
    paddingTop: spacing.base,
  },
});
