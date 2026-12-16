import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import { authApi } from '@/api/auth-api';

import { otpErrorMessage, resendErrorMessage } from './error-messages';
import { normalizeIdentifier } from './identifier';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordValues,
  type ResetPasswordValues,
} from './schemas';

/** Owns both steps of a forgotten password: ask for a code, then use it. */
export function usePasswordReset() {
  const [identifier, setIdentifier] = useState<string | null>(null);
  // A code works once. Its token is kept in case saving the password fails.
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const identifierForm = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: '' },
  });
  const passwordForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: '', password: '', confirmPassword: '' },
  });

  const requestCode = identifierForm.handleSubmit(async (values) => {
    setSubmitError(null);
    const normalized = normalizeIdentifier(values.identifier);
    try {
      await authApi.requestPasswordReset(normalized);
      setIdentifier(normalized);
    } catch (error) {
      setSubmitError(resendErrorMessage(error));
    }
  });

  const savePassword = passwordForm.handleSubmit(async ({ otp, password }) => {
    if (!identifier) {
      return;
    }
    setSubmitError(null);
    try {
      const token = resetToken ?? (await authApi.verifyPasswordResetCode(identifier, otp));
      setResetToken(token);
      await authApi.completePasswordReset(token, password);
      Alert.alert('Password changed', 'Sign in with your new password.');
      router.replace('/login');
    } catch (error) {
      setSubmitError(otpErrorMessage(error));
    }
  });

  /** Back to the first step, to correct the account or to get a new code. */
  const startOver = () => {
    setIdentifier(null);
    setResetToken(null);
    setSubmitError(null);
    passwordForm.reset();
  };

  return { identifier, identifierForm, passwordForm, requestCode, savePassword, startOver, submitError };
}
