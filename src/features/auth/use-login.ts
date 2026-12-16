import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { authApi } from '@/api/auth-api';
import { ApiError } from '@/api/errors';
import { useSessionStore } from '@/stores/session-store';

import { loginErrorMessage } from './error-messages';
import { normalizeIdentifier } from './identifier';
import { loginSchema, type LoginValues } from './schemas';

/** Sends a new code and opens the screen that asks for it. */
async function continueVerification(userId: string): Promise<void> {
  // Without a new code the screen still opens: it can ask for one again
  const codeSent = await authApi.resendOtp(userId, 'REGISTER').then(
    () => true,
    () => false,
  );
  router.push({ pathname: '/verify-otp' as any, params: { userId, codeSent: String(codeSent) } });
}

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
      await startSession(tokens);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'USER_NOT_VERIFIED' && error.userId) {
        await continueVerification(error.userId);
        return;
      }
      setSubmitError(loginErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  });

  return { form, onSubmit, submitting, submitError, clearSubmitError };
}
