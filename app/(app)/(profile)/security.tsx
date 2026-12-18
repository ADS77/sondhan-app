import { Controller, useWatch, type Control } from 'react-hook-form';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader, AppInput, AppText, FormError, PrimaryButton } from '@/components/ui';
import { PasswordHint } from '@/features/auth/password-hint';
import type { ChangePasswordValues } from '@/features/auth/schemas';
import { useChangePassword } from '@/features/auth/use-change-password';
import { colors, spacing } from '@/theme';

/** 33 Security: change the password, which also signs out every other device. */
export default function SecurityScreen() {
  const insets = useSafeAreaInsets();
  const { form, onSubmit, submitError } = useChangePassword();
  const newPassword = useWatch({ control: form.control, name: 'password' });

  return (
    <View style={styles.container}>
      <AppHeader title="Security" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <AppText variant="h3">Change password</AppText>
        <AppText variant="body" color="textSecondary">
          Every other device is signed out. Do this if you lost a phone or someone else may know your password.
        </AppText>
        <PasswordField control={form.control} name="currentPassword" label="Current password" />
        <PasswordField control={form.control} name="password" label="New password" />
        <PasswordHint password={newPassword} hasError={!!form.formState.errors.password} />
        <PasswordField control={form.control} name="confirmPassword" label="Repeat new password" />
        {submitError && <FormError message={submitError} />}
        <PrimaryButton
          label="Change password"
          onPress={() => void onSubmit()}
          loading={form.formState.isSubmitting}
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

interface PasswordFieldProps {
  control: Control<ChangePasswordValues>;
  name: keyof ChangePasswordValues;
  label: string;
}

function PasswordField({ control, name, label }: PasswordFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState }) => (
        <AppInput
          label={label}
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          error={fieldState.error?.message}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    gap: spacing.base,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
});
