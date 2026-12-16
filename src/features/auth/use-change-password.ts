import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import { authApi } from '@/api/auth-api';
import { replaceTokens } from '@/api/token-manager';

import { changePasswordErrorMessage } from './error-messages';
import { changePasswordSchema, type ChangePasswordValues } from './schemas';

export function useChangePassword() {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  });

  const onSubmit = form.handleSubmit(async ({ currentPassword, password }) => {
    setSubmitError(null);
    try {
      await replaceTokens((accessToken) => authApi.changePassword(accessToken, currentPassword, password));
      form.reset();
      Alert.alert('Password changed', 'All your other devices were signed out.');
      router.back();
    } catch (error) {
      setSubmitError(changePasswordErrorMessage(error));
    }
  });

  return { form, onSubmit, submitError };
}
