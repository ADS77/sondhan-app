import type { ZodType } from 'zod';

import { ApiError } from './errors';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Unwraps `RestApiResponse`. Single objects live in `success.data`; lists use
 * `success.listData`. Bodies that are not enveloped (e.g. logout) pass through.
 */
export function unwrapEnvelope<T>(body: unknown): T {
  if (!isRecord(body)) {
    throw new ApiError('The server returned an unexpected response.', { kind: 'parse' });
  }

  const success = body.success;
  if (isRecord(success)) {
    if (success.data !== undefined && success.data !== null) {
      return success.data as T;
    }
    if (Array.isArray(success.listData)) {
      return success.listData as T;
    }
  }

  return body as T;
}

/** Validates an unwrapped payload against its schema and normalizes failures. */
export function parsePayload<T>(payload: unknown, schema: ZodType<T>): T {
  const result = schema.safeParse(payload);
  if (!result.success) {
    if (__DEV__) {
      console.error('Schema validation failed:', {
        payload: JSON.stringify(payload, null, 2),
        errors: result.error.issues,
      });
    }
    throw new ApiError('The server returned an unexpected response.', {
      kind: 'parse',
      cause: result.error,
    });
  }
  return result.data;
}
