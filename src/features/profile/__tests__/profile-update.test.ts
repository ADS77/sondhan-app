import { toProfileUpdate } from '../profile-update';

const form = {
  firstName: ' Rahim ',
  lastName: 'Uddin',
  bloodGroup: 'A_POSITIVE' as const,
  place: { district: 'Dhaka', city: 'Savar' },
  address: 'Road 5',
};

describe('toProfileUpdate', () => {
  it('sends the town without coordinates unless the phone measured them', () => {
    expect(toProfileUpdate(form)).toEqual({
      first_name: 'Rahim',
      last_name: 'Uddin',
      bloodGroup: 'A_POSITIVE',
      geoLocation: { city: 'Savar', district: 'Dhaka', country: 'Bangladesh', address: 'Road 5' },
    });
    const coordinates = { latitude: 23.85, longitude: 90.26 };
    expect(toProfileUpdate({ ...form, place: { ...form.place, coordinates } }).geoLocation).toMatchObject(coordinates);
  });

  it('sends an emptied address, so the server removes it', () => {
    expect(toProfileUpdate({ ...form, address: ' ' }).geoLocation?.address).toBe('');
  });

  it('leaves out what the server cannot store', () => {
    const update = toProfileUpdate({ ...form, bloodGroup: 'UNKNOWN', place: { district: '', city: '' } });
    expect(update.bloodGroup).toBeUndefined();
    expect(update.geoLocation).toBeUndefined();
  });
});
