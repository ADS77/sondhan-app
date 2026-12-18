import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { CountryCode } from 'react-native-country-picker-modal';

import { authApi } from '@/api/auth-api';
import { getPlaceErrors, hasPlaceErrors } from '@/features/location/place';
import { usePlace } from '@/features/location/use-place';

import { registerErrorMessage } from './error-messages';
import { DEFAULT_COUNTRY, toE164 } from './phone';
import { toRegisterRequest, type UserType } from './registration';
import { createRegisterSchema, type RegisterValues } from './schemas';

/**
 * Owns the registration form, submission state, and error mapping. The screen
 * only renders fields and feedback.
 */
export function useRegister(countryCode: CountryCode = DEFAULT_COUNTRY.code) {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const place = usePlace();
  const [address, setAddress] = useState('');
  const [userType, setUserType] = useState<UserType>('donor');
  const [showPlaceErrors, setShowPlaceErrors] = useState(false);
  const placeErrors = getPlaceErrors(place.place);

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
    },
    mode: 'onTouched',
  });

  const clearSubmitError = () => setSubmitError(null);

  const submitValid = form.handleSubmit(async (values) => {
    if (hasPlaceErrors(placeErrors)) {
      return;
    }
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

      const response = await authApi.register(
        toRegisterRequest({ values, phone, place: place.place, address, userType }),
      );

      // Navigate to OTP verification screen with user_id
      router.push({
        pathname: '/verify-otp' as any,
        params: {
          userId: response.user_id,
          expiresIn: response.otp_expires_in_seconds?.toString() ?? '300',
        },
      });
    } catch (error) {
      setSubmitError(registerErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  });

  const onSubmit = () => {
    setShowPlaceErrors(true);
    void submitValid();
  };

  return {
    form,
    onSubmit,
    submitting,
    submitError,
    clearSubmitError,
    place,
    placeErrors: showPlaceErrors ? placeErrors : undefined,
    address,
    setAddress,
    userType,
    setUserType,
  };
}
