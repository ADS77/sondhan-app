import { router } from 'expo-router';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { useLogin } from '@/features/auth/use-login';
import { colors, spacing } from '@/theme';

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
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Logo and title */}
        <View style={styles.titleSection}>
          <Svg width={40} height={40} viewBox="0 0 48 48" accessibilityLabel="Sondhan logo">
            <Path
              d="M24 3C24 3 8 20 8 30.5a16 16 0 0 0 32 0C40 20 24 3 24 3z"
              fill="#D62839"
            />
            <Circle
              cx="22.5"
              cy="30"
              r="6.5"
              fill="none"
              stroke="#fff"
              strokeWidth="3.2"
            />
            <Path
              d="m27.3 34.8 4.2 4.2"
              stroke="#fff"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </Svg>
          <AppText style={styles.title}>Welcome back</AppText>
          <AppText style={styles.subtitle}>Log in to find donors or respond to requests.</AppText>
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
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                  </Svg>
                  <TextInput
                    style={styles.input}
                    placeholder="+880 1712-000000"
                    placeholderTextColor="#9CA3AF"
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
                {errors.identifier ? (
                  <AppText style={styles.errorText}>{errors.identifier.message}</AppText>
                ) : null}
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
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Rect x="5" y="11" width="14" height="10" rx="2" />
                    <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </Svg>
                  <TextInput
                    style={styles.input}
                    placeholder="Your password"
                    placeholderTextColor="#9CA3AF"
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
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                      <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                      <Circle cx="12" cy="12" r="3" />
                      {showPassword && <Path d="M4 4l16 16" />}
                    </Svg>
                  </Pressable>
                </View>
                {errors.password ? (
                  <AppText style={styles.errorText}>{errors.password.message}</AppText>
                ) : null}
              </View>
            )}
          />

          <View style={styles.forgotPasswordContainer}>
            <Pressable
              onPress={() => router.push('/help' as any)}
              accessibilityRole="link"
            >
              <AppText style={styles.linkText}>Forgot password?</AppText>
            </Pressable>
          </View>
        </View>

        {submitError ? (
          <AppText style={styles.submitError}>{submitError}</AppText>
        ) : null}

        {/* Log in button */}
        <Pressable
          style={[styles.primaryButton, submitting && styles.buttonDisabled]}
          onPress={onSubmit}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Log in"
        >
          <AppText style={styles.primaryButtonText}>
            {submitting ? 'Logging in...' : 'Log in'}
          </AppText>
        </Pressable>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <AppText style={styles.dividerText}>or</AppText>
          <View style={styles.divider} />
        </View>

        {/* Google sign-in */}
        <Pressable
          style={styles.secondaryButton}
          onPress={() => {
            // TODO: Implement Google sign-in
          }}
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24">
            <Path
              d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"
              fill="#4285F4"
            />
            <Path
              d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"
              fill="#34A853"
            />
            <Path
              d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"
              fill="#FBBC05"
            />
            <Path
              d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z"
              fill="#EA4335"
            />
          </Svg>
          <AppText style={styles.secondaryButtonText}>Continue with Google</AppText>
        </Pressable>

        {/* Footer */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.footerRow}>
            <AppText style={styles.footerText}>New to Sondhan? </AppText>
            <Pressable
              onPress={() => router.push('/register' as any)}
              accessibilityRole="link"
            >
              <AppText style={styles.linkText}>Create an account</AppText>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 24,
  },
  titleSection: {
    gap: 8,
  },
  title: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 28,
    lineHeight: 34,
    color: colors.navy,
    letterSpacing: -0.01 * 28,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  form: {
    gap: 16,
  },
  fieldContainer: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  inputContainer: {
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
  inputError: {
    borderColor: '#D62839',
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: 'Inter_400Regular',
  },
  eyeButton: {
    width: 40,
    height: 40,
    marginRight: -8,
    alignItems: 'center',
    justifyContent: 'center',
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
  forgotPasswordContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D62839',
  },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  secondaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});
