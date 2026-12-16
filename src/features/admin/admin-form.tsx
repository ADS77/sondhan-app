import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toApiError } from '@/api/errors';
import { AppHeader, AppInput, FormError } from '@/components/ui';
import { colors, spacing } from '@/theme';

import { MAX_REASON_LENGTH } from './admin-rules';

type AdminFormProps = PropsWithChildren<{
  title: string;
  /** Whatever went wrong when the form was sent. */
  error?: unknown;
}>;

/** A screen with a few fields and buttons. */
export function AdminForm({ title, error, children }: AdminFormProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <AppHeader title={title} />
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xxl }]}
        keyboardShouldPersistTaps="handled"
      >
        {error ? <FormError message={toApiError(error).message} /> : null}
        {children}
      </ScrollView>
    </View>
  );
}

type ReasonInputProps = {
  value: string;
  /** Says who reads the reason. */
  helperText?: string;
  onChange: (reason: string) => void;
};

/** Every admin decision that affects someone is explained to them. */
export function ReasonInput({ value, onChange, helperText = 'The person will read this.' }: ReasonInputProps) {
  return (
    <AppInput
      label="Reason"
      value={value}
      onChangeText={onChange}
      maxLength={MAX_REASON_LENGTH}
      helperText={helperText}
      returnKeyType="done"
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    padding: spacing.lg,
    gap: spacing.base,
  },
});
