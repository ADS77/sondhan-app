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
import { useLogin } from '@/features/auth/use-login';
import { spacing } from '@/theme';

export default function LoginScreen() {
  const { form, onSubmit, submitting, submitError, clearSubmitError } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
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
        <AppText variant="h1">Welcome back</AppText>
        <AppText variant="body" color="textSecondary">
          Sign in to find donors and coordinate donations.
        </AppText>
      </View>

      <AppCard style={styles.form}>
        <Controller
          control={control}
          name="identifier"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Email or phone"
              placeholder="you@example.com or +8801…"
              value={value}
              onChangeText={(next) => {
                clearSubmitError();
                onChange(next);
              }}
              onBlur={onBlur}
              error={errors.identifier?.message}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              keyboardType="email-address"
              returnKeyType="next"
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Password"
              placeholder="Your password"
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
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={() => void onSubmit()}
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

        {submitError ? <FormError message={submitError} /> : null}

        <PrimaryButton
          label="Sign in"
          onPress={onSubmit}
          loading={submitting}
          fullWidth
        />
      </AppCard>

      <View style={styles.footer}>
        <AppText variant="body" color="textSecondary" align="center">
          {"Don't have an account? "}
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/register' as any)}
            hitSlop={spacing.sm}
          >
            <AppText variant="body" color="primary">
              Sign up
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
  footer: {
    paddingTop: spacing.base,
  },
});
