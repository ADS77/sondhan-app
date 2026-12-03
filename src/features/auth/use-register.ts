import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { CountryCode } from 'react-native-country-picker-modal';

import { authApi } from '@/api/auth-api';
import type { RegisterRequest } from '@/api/schemas';
import type { BloodGroup } from '@/types/domain';

import { registerErrorMessage } from './error-messages';
import { DEFAULT_COUNTRY, toE164 } from './phone';
import { createRegisterSchema, type RegisterValues } from './schemas';

/**
 * Owns the registration form, submission state, and error mapping. The screen
 * only renders fields and feedback.
 */
export function useRegister(countryCode: CountryCode = DEFAULT_COUNTRY.code) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const resolver = useMemo(
    () => zodResolver(createRegisterSchema(countryCode)),
    [countryCode],
  );

  const form = useForm<RegisterValues>({
    resolver,
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      bloodGroup: '',
      city: '',
    },
    mode: 'onBlur',
  });

  const clearSubmitError = () => setSubmitError(null);

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const phone = toE164(values.phone, countryCode);
      if (!phone) {
        form.setError('phone', {
          type: 'manual',
          message: 'Enter a valid phone number for the selected country',
        });
        return;
      }

      const request: RegisterRequest = {
        first_name: values.firstName.trim(),
        last_name: values.lastName.trim(),
        email: values.email.toLowerCase().trim(),
        phone,
        password: values.password,
        blood_group: values.bloodGroup as BloodGroup,
        geo_location: {
          city: values.city.trim(),
        },
      };

      const response = await authApi.register(request);

      // Navigate to OTP verification screen with user_id and purpose
      router.push({
        pathname: '/verify-otp' as any,
        params: {
          userId: response.user_id,
          purpose: 'REGISTER',
          expiresIn: response.otp_expires_in_seconds?.toString() ?? '300',
        },
      });
    } catch (error) {
      setSubmitError(registerErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  });

  return { form, onSubmit, submitting, submitError, clearSubmitError };
}
