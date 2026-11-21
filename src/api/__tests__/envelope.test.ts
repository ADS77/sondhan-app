import { z } from 'zod';

import { ApiError } from '../errors';
import { parsePayload, unwrapEnvelope } from '../envelope';

describe('unwrapEnvelope', () => {
  it('reads a single object from success.data', () => {
    expect(unwrapEnvelope({ success: { data: { id: 'user-1' } } })).toEqual({ id: 'user-1' });
  });

  it('reads a list from success.listData', () => {
    expect(unwrapEnvelope({ success: { listData: [1, 2, 3] } })).toEqual([1, 2, 3]);
  });

  it('passes through non-enveloped bodies such as logout', () => {
    expect(unwrapEnvelope({ message: 'Logged out successfully' })).toEqual({
      message: 'Logged out successfully',
    });
  });

  it('rejects non-object bodies', () => {
    expect(() => unwrapEnvelope(null)).toThrow(ApiError);
    expect(() => unwrapEnvelope('plain text')).toThrow(ApiError);
  });
});

describe('parsePayload', () => {
  const schema = z.object({ id: z.string() });

  it('returns validated data', () => {
    expect(parsePayload({ id: 'user-1' }, schema)).toEqual({ id: 'user-1' });
  });

  it('normalizes schema failures to a parse ApiError', () => {
    expect.assertions(2);
    try {
      parsePayload({ id: 7 }, schema);
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).kind).toBe('parse');
    }
  });
});
