import { getMinDonors, parseBloodGroup, parseUnits, toSearchRequest } from '../search-params';

const dhaka = { latitude: '23.75', longitude: '90.38' };

describe('toSearchRequest', () => {
  it('searches everyone in the whole radius when the filters are off', () => {
    const request = toSearchRequest({ ...dhaka, radiusKm: '25', isAvailable: 'false' });

    expect(request).toMatchObject({ latitude: 23.75, longitude: 90.38, initialRadiusKm: 25, maxRadiusKm: 25 });
    expect(request).not.toHaveProperty('isAvailable');
    expect(request).not.toHaveProperty('bloodGroup');
  });

  it('passes on the filters that are on', () => {
    expect(
      toSearchRequest({ ...dhaka, bloodGroup: 'O_NEGATIVE', isAvailable: 'true' }),
    ).toMatchObject({ bloodGroup: 'O_NEGATIVE', isAvailable: true });
  });

  it('adds compatible groups by default when few donors of the group are found', () => {
    expect(toSearchRequest({ ...dhaka, bloodGroup: 'B_POSITIVE', requiredUnits: '3' })).toMatchObject({
      includeCompatible: true,
      minDonors: 5,
    });
  });

  it('leaves compatible groups out when switched off or without a group', () => {
    expect(toSearchRequest({ ...dhaka, bloodGroup: 'B_POSITIVE', includeCompatible: 'false' })).not.toHaveProperty(
      'includeCompatible',
    );
    expect(toSearchRequest({ ...dhaka })).not.toHaveProperty('includeCompatible');
  });

  it('keeps the radius within what the server accepts', () => {
    expect(toSearchRequest({ ...dhaka, radiusKm: '500' })?.maxRadiusKm).toBe(80);
    expect(toSearchRequest({ ...dhaka, radiusKm: 'abc' })?.maxRadiusKm).toBe(10);
  });

  it('only finds confirmed accounts and passes on the extra filters', () => {
    expect(toSearchRequest({ ...dhaka, sort: 'DONATIONS', reportChecked: 'true' })).toMatchObject({
      isVerified: true,
      sort: 'DONATIONS',
      documentVerifiedOnly: true,
    });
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

describe('getMinDonors', () => {
  it('wants the units needed plus two', () => {
    expect(getMinDonors('1')).toBe(3);
    expect(getMinDonors('4')).toBe(6);
  });

  it('counts a search without a request as one unit', () => {
    expect(getMinDonors(undefined)).toBe(3);
    expect(getMinDonors('abc')).toBe(3);
    expect(getMinDonors('0')).toBe(3);
  });
});

describe('parseUnits', () => {
  it('reads the units needed, within what a request may ask for', () => {
    expect(parseUnits('2')).toBe(2);
    expect(parseUnits('50')).toBe(20);
    expect(parseUnits(undefined)).toBe(1);
    expect(parseUnits('-3')).toBe(1);
  });
});
