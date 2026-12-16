import { changePasswordSchema, loginSchema, otpSchema, resetPasswordSchema } from '../schemas';

describe('loginSchema', () => {
  it('accepts an email identifier', () => {
    const result = loginSchema.safeParse({ identifier: 'rahim@example.com', password: 'secret' });
    expect(result.success).toBe(true);
  });

  it('accepts a local phone number that normalizes to E.164', () => {
    const result = loginSchema.safeParse({ identifier: '01712345678', password: 'secret' });
    expect(result.success).toBe(true);
  });

  it('rejects a phone number without a country code', () => {
    const result = loginSchema.safeParse({ identifier: '4155552671', password: 'secret' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('country code');
    }
  });

  it('requires a password value', () => {
    const result = loginSchema.safeParse({ identifier: 'rahim@example.com', password: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Enter your password');
    }
  });
});

describe('otpSchema', () => {
  it('accepts exactly six digits and trims whitespace', () => {
    expect(otpSchema.safeParse({ otp: '123456' }).success).toBe(true);
    expect(otpSchema.safeParse({ otp: ' 123456 ' }).success).toBe(true);
  });

  it('rejects non-numeric and wrong-length codes', () => {
    expect(otpSchema.safeParse({ otp: '12345' }).success).toBe(false);
    expect(otpSchema.safeParse({ otp: 'abcdef' }).success).toBe(false);
    expect(otpSchema.safeParse({ otp: '' }).success).toBe(false);
  });
});

describe('resetPasswordSchema', () => {
  const values = { otp: '123456', password: 'Secret#123', confirmPassword: 'Secret#123' };

  it('accepts a code with a password that follows the sign-up rules', () => {
    expect(resetPasswordSchema.safeParse(values).success).toBe(true);
  });

  it('rejects a weak password and one typed differently', () => {
    expect(resetPasswordSchema.safeParse({ ...values, password: 'secret', confirmPassword: 'secret' }).success).toBe(
      false,
    );
    expect(resetPasswordSchema.safeParse({ ...values, confirmPassword: 'Secret#124' }).success).toBe(false);
  });
});

describe('changePasswordSchema', () => {
  const values = { currentPassword: 'old', password: 'Secret#123', confirmPassword: 'Secret#123' };

  it('accepts an old password that predates the current rules', () => {
    expect(changePasswordSchema.safeParse(values).success).toBe(true);
  });

  it('rejects a weak password, one typed differently and the one already in use', () => {
    const weak = { ...values, password: 'secret', confirmPassword: 'secret' };
    expect(changePasswordSchema.safeParse(weak).success).toBe(false);
    expect(changePasswordSchema.safeParse({ ...values, confirmPassword: 'Secret#124' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ ...values, currentPassword: 'Secret#123' }).success).toBe(false);
  });
});
