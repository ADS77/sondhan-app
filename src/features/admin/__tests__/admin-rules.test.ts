import {
  formatDocumentType,
  formatMinutes,
  formatPoints,
  isSystemAdmin,
  newCorrectionId,
  parseWholeNumber,
} from '../admin-rules';

describe('admin rules', () => {
  it('shows the admin area to system admins only', () => {
    expect(isSystemAdmin({ roles: ['ROLE_DONOR', 'ROLE_SYSTEM_ADMIN'] })).toBe(true);
    expect(isSystemAdmin({ roles: ['ROLE_DONOR'] })).toBe(false);
    expect(isSystemAdmin(null)).toBe(false);
  });

  it('accepts whole numbers within the limits only', () => {
    expect(parseWholeNumber(' 25 ', 1, 100)).toBe(25);
    for (const text of ['', '0', '101', '-5', '1.5', '1e2', 'ten']) {
      expect(parseWholeNumber(text, 1, 100)).toBeNull();
    }
  });

  it('shows time limits in the largest fitting unit', () => {
    expect([15, 60, 90, 360, 1440, 2880].map(formatMinutes)).toEqual([
      '15 minutes',
      '1 hour',
      '90 minutes',
      '6 hours',
      '1 day',
      '2 days',
    ]);
  });

  it('formats points and document types', () => {
    expect([5, 0, -5].map(formatPoints)).toEqual(['+5', '0', '-5']);
    expect(formatDocumentType('BLOOD_REPORT')).toBe('Blood report');
  });

  it('makes a different, valid id for every correction', () => {
    expect(newCorrectionId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(newCorrectionId()).not.toBe(newCorrectionId());
  });
});
