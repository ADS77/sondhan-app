import { z } from 'zod';

import { isValidIdentifier, normalizeIdentifier } from './identifier';

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Enter your email or phone number')
    .refine(
      (value) => isValidIdentifier(normalizeIdentifier(value)),
      'Enter a valid email or phone number with country code',
    ),
  // Login only requires a value: the strict password policy is enforced by the
  // backend on both login and registration, and older accounts may differ.
  password: z.string().min(1, 'Enter your password').max(72, 'Password is too long'),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const OTP_LENGTH = 6;

export const otpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Enter the ${OTP_LENGTH}-digit code`),
});

export type OtpValues = z.infer<typeof otpSchema>;

/** Minimum password length to match common backend policies. */
const MIN_PASSWORD_LENGTH = 8;

/** Password must contain: uppercase, lowercase, digit, special char. */
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]+$/;

export const registerSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'Enter your first name')
    .max(50, 'First name is too long'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Enter your last name')
    .max(50, 'Last name is too long'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address')
    .email('Enter a valid email address')
    .toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(1, 'Enter your phone number')
    .refine(
      (value) => {
        const normalized = normalizeIdentifier(value);
        return /^\+[1-9]\d{7,14}$/.test(normalized);
      },
      'Enter a valid phone number with country code (e.g., +880…)',
    ),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
    .max(72, 'Password is too long')
    .refine(
      (value) => PASSWORD_PATTERN.test(value),
      'Password must include uppercase, lowercase, number, and special character',
    ),
  confirmPassword: z.string().min(1, 'Confirm your password'),
  bloodGroup: z
    .string()
    .min(1, 'Select your blood group')
    .refine(
      (value) => ['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'].includes(value),
      'Select a valid blood group',
    ),
  city: z.string().trim().min(1, 'Enter your city').max(100, 'City name is too long'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export type RegisterValues = z.infer<typeof registerSchema>;
