import { canCancelRequest, getClosedNoticeText, getNeededByError, isRequestClosed } from '../request-rules';

describe('canCancelRequest', () => {
  it('allows cancelling before and after donors accept', () => {
    expect(canCancelRequest('PENDING')).toBe(true);
    expect(canCancelRequest('ACCEPTED')).toBe(true);
  });

  it.each(['PENDING_APPROVAL', 'DISPUTED', 'FULFILLED', 'CANCELLED', 'EXPIRED'] as const)(
    'refuses a request that is %s',
    (status) => {
      expect(canCancelRequest(status)).toBe(false);
    }
  );
});

describe('getNeededByError', () => {
  const now = new Date('2026-12-16T10:00:00Z');

  it('accepts a time between now and 30 days ahead', () => {
    expect(getNeededByError(new Date('2026-12-16T10:05:00Z'), now)).toBeNull();
    expect(getNeededByError(new Date('2027-01-15T09:59:00Z'), now)).toBeNull();
  });

  it('refuses a time that has passed, such as earlier today', () => {
    expect(getNeededByError(new Date('2026-12-16T09:00:00Z'), now)).toMatch(/already passed/);
  });

  it('refuses a date the backend would reject as too far ahead', () => {
    expect(getNeededByError(new Date('2027-01-15T10:01:00Z'), now)).toMatch(/30 days/);
  });
});

describe('isRequestClosed', () => {
  it('is true only for requests that ended without being fulfilled', () => {
    expect(isRequestClosed('CANCELLED')).toBe(true);
    expect(isRequestClosed('EXPIRED')).toBe(true);
    expect(isRequestClosed('ACCEPTED')).toBe(false);
    expect(isRequestClosed('FULFILLED')).toBe(false);
  });
});

describe('getClosedNoticeText', () => {
  it('tells the donor who cancelled', () => {
    expect(getClosedNoticeText({ reason: 'CANCELLED', requesterName: 'Rahim' })).toBe(
      'Rahim cancelled the blood request you accepted. You no longer need to donate.'
    );
  });

  it('tells the donor that the request expired', () => {
    expect(getClosedNoticeText({ reason: 'EXPIRED', requesterName: 'Rahim' })).toBe(
      'The blood request from Rahim that you accepted has expired. You no longer need to donate.'
    );
  });

  it('works without a name', () => {
    expect(getClosedNoticeText({})).toBe(
      'The requester cancelled the blood request you accepted. You no longer need to donate.'
    );
  });
});
