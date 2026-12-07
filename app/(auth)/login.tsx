import { router } from 'expo-router';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppHeader, AppText, PrimaryButton, SecondaryButton } from '@/components/ui';
import { useLogin } from '@/features/auth/use-login';
import { colors, components, spacing, typography } from '@/theme';

/**
 * 03 Login Screen
 * Design reference: Login.dc.html
 *
 * User authentication screen with phone/email and password.
 */
export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { form, onSubmit, submitting, submitError, clearSubmitError } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    formState: { errors },
  } = form;

  return (
    <View style={styles.container}>
      {/* Header bar with back button */}
      <AppHeader title="" backAction="back" />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Logo and title */}
        <View style={styles.titleSection}>
          <Svg width={40} height={40} viewBox="0 0 48 48" accessibilityLabel="Sondhan logo">
            <Path
              d="M24 3C24 3 8 20 8 30.5a16 16 0 0 0 32 0C40 20 24 3 24 3z"
              fill={colors.primary}
            />
            <Circle cx="22.5" cy="30" r="6.5" fill="none" stroke={colors.textInverse} strokeWidth="3.2" />
            <Path d="m27.3 34.8 4.2 4.2" stroke={colors.textInverse} strokeWidth="3.2" strokeLinecap="round" />
          </Svg>
          <AppText style={styles.title}>Welcome back</AppText>
          <AppText variant="body" color="textSecondary">
            Log in to find donors or respond to requests.
          </AppText>
        </View>

        {/* Form fields */}
        <View style={styles.form}>
          <Controller
            control={control}
            name="identifier"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.fieldContainer}>
                <AppText style={styles.label}>Phone number or email</AppText>
                <View style={[styles.inputContainer, errors.identifier && styles.inputError]}>
                  <Svg
                    width={components.icon.default}
                    height={components.icon.default}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={colors.textSecondary}
                    strokeWidth={1.8}
                  >
                    <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                  </Svg>
                  <TextInput
                    style={styles.input}
                    placeholder="+880 1712-000000"
                    placeholderTextColor={colors.textMuted}
                    value={value}
                    onChangeText={(text) => {
                      clearSubmitError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="username"
                    textContentType="username"
                    keyboardType="email-address"
                    returnKeyType="next"
                  />
                </View>
                {errors.identifier && (
                  <AppText variant="bodySmall" color="error" style={styles.errorText}>
                    {errors.identifier.message}
                  </AppText>
                )}
              </View>
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.fieldContainer}>
                <AppText style={styles.label}>Password</AppText>
                <View style={[styles.inputContainer, errors.password && styles.inputError]}>
                  <Svg
                    width={components.icon.default}
                    height={components.icon.default}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={colors.textSecondary}
                    strokeWidth={1.8}
                  >
                    <Rect x="5" y="11" width="14" height="10" rx="2" />
                    <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </Svg>
                  <TextInput
                    style={styles.input}
                    placeholder="Your password"
                    placeholderTextColor={colors.textMuted}
                    value={value}
                    onChangeText={(text) => {
                      clearSubmitError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="current-password"
                    textContentType="password"
                    returnKeyType="go"
                    onSubmitEditing={() => void onSubmit()}
                  />
                  <Pressable
                    style={styles.eyeButton}
                    onPress={() => setShowPassword(!showPassword)}
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <Svg
                      width={components.icon.default}
                      height={components.icon.default}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={colors.textSecondary}
                      strokeWidth={1.8}
                    >
                      <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                      <Circle cx="12" cy="12" r="3" />
                      {showPassword && <Path d="M4 4l16 16" />}
                    </Svg>
                  </Pressable>
                </View>
                {errors.password && (
                  <AppText variant="bodySmall" color="error" style={styles.errorText}>
                    {errors.password.message}
                  </AppText>
                )}
              </View>
            )}
          />

          <View style={styles.forgotPasswordContainer}>
            <Pressable onPress={() => router.push('/help' as any)} accessibilityRole="link">
              <AppText variant="bodySmall" color="primary" style={styles.linkText}>
                Forgot password?
              </AppText>
            </Pressable>
          </View>
        </View>

        {submitError && (
          <AppText variant="body" color="error" align="center">
            {submitError}
          </AppText>
        )}

        {/* Log in button */}
        <PrimaryButton
          label={submitting ? 'Logging in...' : 'Log in'}
          onPress={onSubmit}
          loading={submitting}
          disabled={submitting}
          fullWidth
        />

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <AppText variant="bodySmall" color="textSecondary">
            or
          </AppText>
          <View style={styles.divider} />
        </View>

        {/* Google sign-in */}
        <SecondaryButton
          label="Continue with Google"
          onPress={() => {
            // TODO: Implement Google sign-in
          }}
          fullWidth
        />

        {/* Footer */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.base }]}>
          <View style={styles.footerRow}>
            <AppText variant="bodySmall" color="textSecondary">
              New to Sondhan?{' '}
            </AppText>
            <Pressable onPress={() => router.push('/register' as any)} accessibilityRole="link">
              <AppText variant="bodySmall" color="primary" style={styles.linkText}>
                Create an account
              </AppText>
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
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.base,
    gap: spacing.xl,
  },
  titleSection: {
    gap: spacing.sm,
  },
  title: {
    ...typography.display,
    color: colors.navy,
    letterSpacing: -0.3,
  },
  form: {
    gap: spacing.base,
  },
  fieldContainer: {
    gap: spacing['xs+'],
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  inputContainer: {
    height: components.input.height,
    borderRadius: components.input.radius,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: components.input.horizontalPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['sm+'],
  },
  inputError: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
  },
  eyeButton: {
    width: components.touchTarget.min,
    height: components.touchTarget.min,
    marginRight: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontWeight: '500',
  },
  forgotPasswordContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  linkText: {
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  footer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
