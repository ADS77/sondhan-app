import { toRegisterRequest } from '../registration';
import type { RegisterValues } from '../schemas';

const values: RegisterValues = {
  firstName: ' Farhana ',
  lastName: 'Akter',
  email: 'Farhana@Example.com',
  phone: '1712345678',
  password: 'Secret#123',
  confirmPassword: 'Secret#123',
  bloodGroup: 'A_POSITIVE',
};
const base = { values, phone: '+8801712345678', address: ' ', userType: 'donor' as const };
const savar = { district: 'Dhaka', city: 'Savar' };

describe('toRegisterRequest', () => {
  it('sends the whole town, without coordinates that were never measured', () => {
    expect(toRegisterRequest({ ...base, place: savar })).toEqual({
      first_name: 'Farhana',
      last_name: 'Akter',
      email: 'farhana@example.com',
      phone: '+8801712345678',
      password: 'Secret#123',
      blood_group: 'A_POSITIVE',
      geo_location: { address: undefined, city: 'Savar', district: 'Dhaka', country: 'Bangladesh' },
      is_available: true,
    });
  });

  it('sends the position of the phone when it was used', () => {
    const coordinates = { latitude: 23.85, longitude: 90.26 };
    expect(toRegisterRequest({ ...base, place: { ...savar, coordinates } }).geo_location).toMatchObject(coordinates);
  });

  it('does not offer people as donors who only want to request', () => {
    expect(toRegisterRequest({ ...base, place: savar, userType: 'requester' }).is_available).toBe(false);
  });
});
