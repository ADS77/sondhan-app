import { ApiError } from '@/api/errors';

const GENERIC_ERROR = 'Something went wrong. Please try again.';

function detailsMessage(error: ApiError): string | null {
  const messages = error.details?.map((detail) => detail.message).filter(Boolean);
  return messages && messages.length > 0 ? messages.join('\n') : null;
}

/** User-facing message for a failed sign-in. Never includes credentials. */
export function loginErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return GENERIC_ERROR;
  }

  if (error.kind === 'network' || error.kind === 'timeout') {
    return error.message;
  }

  if (error.status === 401) {
    return 'Incorrect email/phone or password.';
  }

  if (error.code === 'ACCOUNT_LOCKED') {
    return error.message;
  }

  if (error.code === 'USER_NOT_VERIFIED') {
    return 'This account is not verified yet. Complete the verification code sent during registration, then sign in again.';
  }

  if (error.status === 429) {
    return 'Too many sign-in attempts. Please wait a few minutes and try again.';
  }

  if (error.status === 400) {
    return detailsMessage(error) ?? error.message;
  }

  return error.message;
}

/** User-facing message for a failed OTP verification. */
export function otpErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return GENERIC_ERROR;
  }

  if (error.kind === 'network' || error.kind === 'timeout') {
    return error.message;
  }

  switch (error.code) {
    case 'INVALID_OTP':
      return 'That code is incorrect. Check the 6 digits and try again.';
    case 'OTP_EXPIRED':
      return 'That code has expired. Request a new code and try again.';
    case 'OTP_ALREADY_USED':
      return 'That code was already used. Request a new code.';
    case 'ACCOUNT_LOCKED':
      return error.message;
    default:
      break;
  }

  if (error.status === 429) {
    return 'Too many attempts. Please wait a few minutes and try again.';
  }

  if (error.status === 400) {
    return detailsMessage(error) ?? error.message;
  }

  return error.message;
}

/** User-facing message for a failed password change. */
export function changePasswordErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return GENERIC_ERROR;
  }
  if (error.status === 429) {
    return 'Too many attempts. Please wait a few minutes and try again.';
  }
  return detailsMessage(error) ?? error.message;
}

/** User-facing message for a failed OTP resend. */
export function resendErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return GENERIC_ERROR;
  }

  if (error.kind === 'network' || error.kind === 'timeout') {
    return error.message;
  }

  if (error.status === 429) {
    return 'Please wait before requesting another code.';
  }

  return error.message;
}

/** User-facing message for a failed registration. */
export function registerErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return GENERIC_ERROR;
  }

  if (error.kind === 'network' || error.kind === 'timeout') {
    return error.message;
  }

  if (error.status === 409) {
    return 'An account with this email or phone number already exists.';
  }

  if (error.status === 429) {
    return 'Too many registration attempts. Please wait a few minutes and try again.';
  }

  if (error.status === 400) {
    return detailsMessage(error) ?? error.message;
  }

  return error.message;
}
