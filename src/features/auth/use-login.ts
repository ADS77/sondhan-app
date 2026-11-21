import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { authApi } from '@/api/auth-api';
import { useSessionStore } from '@/stores/session-store';

import { loginErrorMessage } from './error-messages';
import { normalizeIdentifier } from './identifier';
import { loginSchema, type LoginValues } from './schemas';

/**
 * Owns the sign-in form, submission state, and error mapping. The screen only
 * renders fields and feedback.
 */
export function useLogin() {
  const startSession = useSessionStore((state) => state.startSession);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
    mode: 'onBlur',
  });

  const clearSubmitError = () => setSubmitError(null);

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const tokens = await authApi.login(
        normalizeIdentifier(values.identifier),
        values.password,
      );
      console.log('Login successful, tokens received:', {
        hasAccessToken: !!tokens.accessToken,
        hasRefreshToken: !!tokens.refreshToken,
      });
      await startSession(tokens);
      console.log('Session started successfully');
    } catch (error) {
      console.error('Login error:', error);
      setSubmitError(loginErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  });

  return { form, onSubmit, submitting, submitError, clearSubmitError };
}
