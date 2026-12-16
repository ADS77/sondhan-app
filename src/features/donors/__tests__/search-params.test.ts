import { parseBloodGroup, toSearchRequest } from '../search-params';

const dhaka = { latitude: '23.75', longitude: '90.38' };

describe('toSearchRequest', () => {
  it('searches everyone in the whole radius when the filters are off', () => {
    const request = toSearchRequest({ ...dhaka, radiusKm: '25', isAvailable: 'false', isVerified: 'false' });

    expect(request).toMatchObject({ latitude: 23.75, longitude: 90.38, initialRadiusKm: 25, maxRadiusKm: 25 });
    expect(request).not.toHaveProperty('isAvailable');
    expect(request).not.toHaveProperty('isVerified');
    expect(request).not.toHaveProperty('bloodGroup');
  });

  it('passes on the filters that are on', () => {
    expect(
      toSearchRequest({ ...dhaka, bloodGroup: 'O_NEGATIVE', isAvailable: 'true', isVerified: 'true' }),
    ).toMatchObject({ bloodGroup: 'O_NEGATIVE', isAvailable: true, isVerified: true });
  });

  it('keeps the radius within what the server accepts', () => {
    expect(toSearchRequest({ ...dhaka, radiusKm: '500' })?.maxRadiusKm).toBe(80);
    expect(toSearchRequest({ ...dhaka, radiusKm: 'abc' })?.maxRadiusKm).toBe(10);
  });

  it('does not guess a position', () => {
    expect(toSearchRequest({ bloodGroup: 'O_NEGATIVE' })).toBeNull();
  });
});

describe('parseBloodGroup', () => {
  it('ignores anything that is not a blood group', () => {
    expect(parseBloodGroup('AB_POSITIVE')).toBe('AB_POSITIVE');
    expect(parseBloodGroup('UNKNOWN')).toBeUndefined();
    expect(parseBloodGroup('x')).toBeUndefined();
  });
});
