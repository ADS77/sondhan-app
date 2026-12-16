import { isAxiosError } from 'axios';

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'parse' | 'unknown';

export type ApiErrorDetail = {
  field?: string;
  message: string;
};

type ApiErrorInit = {
  status?: number;
  code?: string;
  kind?: ApiErrorKind;
  details?: ApiErrorDetail[];
  userId?: string;
  cause?: unknown;
};

/**
 * Normalized error for every failure that crosses the transport layer.
 * Screens should branch on `status`/`code`, never on Axios internals.
 */
export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly kind: ApiErrorKind;
  readonly details?: ApiErrorDetail[];
  /** With `USER_NOT_VERIFIED`: the account that still needs its code. */
  readonly userId?: string;

  constructor(message: string, init: ApiErrorInit = {}) {
    super(message, init.cause !== undefined ? { cause: init.cause } : undefined);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.kind = init.kind ?? 'unknown';
    this.details = init.details;
    this.userId = init.userId;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isNetworkError(): boolean {
    return this.kind === 'network' || this.kind === 'timeout';
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'The request was invalid. Please check your details.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do that.',
  404: 'We could not find what you requested.',
  409: 'That action conflicts with an existing record.',
  413: 'The file is too large.',
  415: 'That file type is not supported.',
  429: 'Too many attempts. Please wait and try again.',
  500: 'The server ran into a problem. Please try again.',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

type ErrorPayload = {
  message?: string;
  code?: string;
  details?: ApiErrorDetail[];
  userId?: string;
};

/**
 * Understands both backend error shapes:
 *  - standard `ApiErrorResponse` (`status` numeric, `error` string, `details[]`)
 *  - legacy `RestApiResponse` error form (`status` enum name, `error` object)
 */
export function extractErrorPayload(payload: unknown): ErrorPayload {
  if (!isRecord(payload)) {
    return {};
  }

  const legacyError = isRecord(payload.error) ? payload.error : undefined;
  const code = typeof payload.error === 'string' ? payload.error : undefined;

  const message =
    typeof legacyError?.message === 'string'
      ? legacyError.message
      : typeof payload.message === 'string'
        ? payload.message
        : undefined;

  const details = Array.isArray(payload.details)
    ? payload.details.flatMap((detail) => {
        if (!isRecord(detail) || typeof detail.message !== 'string') {
          return [];
        }
        return [
          {
            field: typeof detail.field === 'string' ? detail.field : undefined,
            message: detail.message,
          },
        ];
      })
    : legacyError && typeof legacyError.message === 'string'
      ? [
          {
            field: typeof legacyError.field === 'string' ? legacyError.field : undefined,
            message: legacyError.message,
          },
        ]
      : undefined;

  const userId = typeof payload.user_id === 'string' ? payload.user_id : undefined;

  return { message, code, details, userId };
}

/** Returns the `error` code from an error body, e.g. `EXPIRED` or `REVOKED`. */
export function extractErrorCode(payload: unknown): string | undefined {
  return extractErrorPayload(payload).code;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError('The request timed out. Please try again.', {
        kind: 'timeout',
        cause: error,
      });
    }

    if (!error.response) {
      return new ApiError('Unable to connect. Check your connection and try again.', {
        kind: 'network',
        cause: error,
      });
    }

    const { status, data } = error.response;
    const payload = extractErrorPayload(data);

    return new ApiError(payload.message ?? STATUS_MESSAGES[status] ?? 'Something went wrong.', {
      status,
      code: payload.code,
      details: payload.details,
      userId: payload.userId,
      kind: 'http',
      cause: error,
    });
  }

  return new ApiError('Something went wrong. Please try again.', { kind: 'unknown', cause: error });
}
