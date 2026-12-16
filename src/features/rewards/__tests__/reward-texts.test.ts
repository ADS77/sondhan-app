import { getRewardTitle } from '../reward-texts';

describe('getRewardTitle', () => {
  it('explains known rewards and still shows unknown ones', () => {
    expect(getRewardTitle('DONATION_CONFIRMED')).toBe('Confirmed donation');
    expect(getRewardTitle('SOMETHING_NEW')).toBe('Points earned');
  });
});
