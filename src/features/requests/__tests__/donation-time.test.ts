import { getDefaultDonationTime, getDonationTimeError, isAfterNeededTime } from '../donation-time';

const now = new Date(2026, 11, 17, 23, 27);
const neededAt = (date: Date) => ({ neededBy: date.toISOString() });

describe('getDefaultDonationTime', () => {
  test('starts with the time the requester needs the blood', () => {
    const needed = new Date(2026, 11, 18, 0, 22);
    expect(getDefaultDonationTime(neededAt(needed), now)).toEqual(needed);
  });

  test('starts with the next full hour when the needed time has passed', () => {
    const needed = new Date(2026, 11, 17, 20, 0);
    expect(getDefaultDonationTime(neededAt(needed), now)).toEqual(new Date(2026, 11, 18, 0, 0));
  });

  test('starts with tomorrow at 10 AM when the needed time is unknown', () => {
    expect(getDefaultDonationTime({ neededBy: null }, now)).toEqual(new Date(2026, 11, 18, 10, 0));
  });
});

test('getDonationTimeError refuses times that have passed', () => {
  expect(getDonationTimeError(new Date(2026, 11, 17, 9, 0), now)).toMatch(/already passed/);
  expect(getDonationTimeError(new Date(2026, 11, 18, 9, 0), now)).toBeNull();
});

test('isAfterNeededTime only warns about times later than the needed one', () => {
  const needed = new Date(2026, 11, 18, 14, 0);
  expect(isAfterNeededTime(new Date(2026, 11, 18, 16, 0), neededAt(needed))).toBe(true);
  expect(isAfterNeededTime(needed, neededAt(needed))).toBe(false);
  expect(isAfterNeededTime(new Date(2026, 11, 18, 16, 0), { neededBy: null })).toBe(false);
});
