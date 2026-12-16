import { formatBlockedDate, isBlockedByMe } from '../safety-rules';

describe('isBlockedByMe', () => {
  const blocked = [{ userId: 'user-2', username: 'Karim' }];

  it('finds a blocked person', () => {
    expect(isBlockedByMe(blocked, 'user-2')).toBe(true);
    expect(isBlockedByMe(blocked, 'user-3')).toBe(false);
  });

  it('is false while the list or the person is unknown', () => {
    expect(isBlockedByMe(undefined, 'user-2')).toBe(false);
    expect(isBlockedByMe(blocked, undefined)).toBe(false);
  });
});

describe('formatBlockedDate', () => {
  it('shows the day', () => {
    expect(formatBlockedDate('2026-12-16T09:00:00Z')).toBe('Blocked 16 Dec 2026');
  });

  it('leaves out a missing or unreadable date', () => {
    expect(formatBlockedDate(null)).toBe('Blocked');
    expect(formatBlockedDate('nonsense')).toBe('Blocked');
  });
});
