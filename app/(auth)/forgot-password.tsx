import { Controller, useWatch } from 'react-hook-form';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppHeader,
  AppInput,
  AppText,
  FormError,
  PrimaryButton,
  SecondaryButton,
} from '@/components/ui';
import { OTP_LENGTH } from '@/features/auth/schemas';
import { PasswordHint } from '@/features/auth/password-hint';
import { usePasswordReset } from '@/features/auth/use-password-reset';
import { colors, spacing } from '@/theme';

type PasswordReset = ReturnType<typeof usePasswordReset>;

/** Forgotten password: the account first, then the emailed code and a new password. */
export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const reset = usePasswordReset();

  return (
    <View style={styles.container}>
      <AppHeader title="Reset password" backAction="back" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        {reset.identifier ? <NewPasswordStep reset={reset} /> : <AccountStep reset={reset} />}
      </ScrollView>
    </View>
  );
}

function AccountStep({ reset }: { reset: PasswordReset }) {
  const { control, formState } = reset.identifierForm;

  return (
    <View style={styles.form}>
      <AppText variant="body" color="textSecondary">
        Enter the phone number or email of your account. We will send a code to its email address.
      </AppText>
      <Controller
        control={control}
        name="identifier"
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            label="Phone number or email"
            placeholder="+880 1712-000000"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={formState.errors.identifier?.message}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            keyboardType="email-address"
            returnKeyType="go"
            onSubmitEditing={() => void reset.requestCode()}
          />
        )}
      />
      {reset.submitError && <FormError message={reset.submitError} />}
      <PrimaryButton
        label="Send code"
        onPress={() => void reset.requestCode()}
        loading={formState.isSubmitting}
        fullWidth
      />
    </View>
  );
}

function NewPasswordStep({ reset }: { reset: PasswordReset }) {
  const { control, formState } = reset.passwordForm;
  const { errors } = formState;
  const password = useWatch({ control, name: 'password' });

  return (
    <View style={styles.form}>
      <AppText variant="body" color="textSecondary">
        If {reset.identifier} has an account, a {OTP_LENGTH}-digit code is on its way to the email address of that
        account.
      </AppText>
      <Controller
        control={control}
        name="otp"
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            label="Code"
            placeholder="000000"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.otp?.message}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            label="New password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
          />
        )}
      />
      <PasswordHint password={password} hasError={!!errors.password} />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            label="Repeat new password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmPassword?.message}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            returnKeyType="go"
            onSubmitEditing={() => void reset.savePassword()}
          />
        )}
      />
      {reset.submitError && <FormError message={reset.submitError} />}
      <PrimaryButton
        label="Change password"
        onPress={() => void reset.savePassword()}
        loading={formState.isSubmitting}
        fullWidth
      />
      <SecondaryButton
        label="Send a new code"
        onPress={reset.startOver}
        disabled={formState.isSubmitting}
        fullWidth
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  form: {
    gap: spacing.base,
  },
});
