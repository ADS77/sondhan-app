import { router, useLocalSearchParams } from 'expo-router';
import { Controller } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppCard,
  AppInput,
  AppText,
  ErrorState,
  FormError,
  PrimaryButton,
  ScreenContainer,
} from '@/components/ui';
import { OTP_LENGTH } from '@/features/auth/schemas';
import { useOtpVerification } from '@/features/auth/use-otp-verification';
import { spacing } from '@/theme';

type OtpParams = {
  userId?: string;
  expiresIn?: string;
  codeSent?: string;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function VerifyOtpScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<OtpParams>();
  const userId = firstValue(params.userId) ?? '';
  const rawExpiresIn = Number(firstValue(params.expiresIn));
  const expiresInSeconds =
    Number.isFinite(rawExpiresIn) && rawExpiresIn > 0 ? rawExpiresIn : undefined;

  const codeSent = firstValue(params.codeSent) !== 'false';

  const {
    form,
    onSubmit,
    onResend,
    submitting,
    submitError,
    clearSubmitError,
    resending,
    cooldown,
    resendMessage,
    expiresIn,
  } = useOtpVerification({ userId, expiresInSeconds, codeSent });

  const {
    control,
    formState: { errors },
  } = form;

  if (!userId) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Verification link is incomplete"
          description="Return to sign in and start again."
          onRetry={() => router.replace('/login')}
          retryLabel="Back to sign in"
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll contentContainerStyle={styles.content}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to sign in"
        hitSlop={spacing.sm}
        onPress={() => router.replace('/login')}
        style={styles.back}
      >
        <AppText variant="label" color="textSecondary">
          ← Back to sign in
        </AppText>
      </Pressable>

      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <AppText variant="h1">Enter your code</AppText>
        <AppText variant="body" color="textSecondary">
          {codeSent
            ? `We sent a ${OTP_LENGTH}-digit code to the email address you registered with.`
            : 'Your account still needs a code. Tap "Resend code" to get one by email.'}
        </AppText>
      </View>

      <AppCard style={styles.form}>
        <Controller
          control={control}
          name="otp"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Verification code"
              placeholder="000000"
              value={value}
              onChangeText={(next) => {
                clearSubmitError();
                onChange(next);
              }}
              onBlur={onBlur}
              error={errors.otp?.message}
              helperText={`The code expires after ${Math.max(1, Math.round(expiresIn / 60))} minutes.`}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              autoFocus
              autoComplete="sms-otp"
              textContentType="oneTimeCode"
              returnKeyType="done"
              onSubmitEditing={() => void onSubmit()}
              style={styles.otpInput}
            />
          )}
        />

        {submitError ? <FormError message={submitError} /> : null}
        {resendMessage ? (
          <AppText variant="bodySmall" color="success" accessibilityLiveRegion="polite">
            {resendMessage}
          </AppText>
        ) : null}

        <PrimaryButton
          label="Verify code"
          onPress={onSubmit}
          loading={submitting}
          fullWidth
        />

        <View style={styles.resendRow}>
          <AppText variant="body" color="textSecondary">
            {cooldown > 0
              ? `Resend code in 0:${String(cooldown).padStart(2, '0')}`
              : 'Didn’t get the code?'}
          </AppText>

          {cooldown === 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Resend verification code"
              accessibilityState={{ disabled: resending, busy: resending }}
              disabled={resending}
              hitSlop={spacing.sm}
              onPress={onResend}
            >
              <AppText variant="label" color={resending ? 'textDisabled' : 'primary'}>
                {resending ? 'Sending…' : 'Resend code'}
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </AppCard>

      <AppText variant="bodySmall" color="textSecondary">
        No code? You may already have an account with this email address or phone number. Check your email, then
        sign in or reset your password.
      </AppText>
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
  back: {
    alignSelf: 'flex-start',
  },
  header: {
    gap: spacing.sm,
  },
  form: {
    gap: spacing.base,
  },
  otpInput: {
    textAlign: 'center',
    letterSpacing: spacing.sm,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
