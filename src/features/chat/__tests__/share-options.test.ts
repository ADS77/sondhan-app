import { getHospitalToShare, getMessageDetails, getSharedPhone } from '../share-options';

describe('getHospitalToShare', () => {
  it('shares the hospital and how to find the ward', () => {
    const request = { hospitalName: 'Square Hospital', instructions: 'ICU, 6th floor' };

    expect(getHospitalToShare(request)).toEqual({ name: 'Square Hospital', notes: 'ICU, 6th floor' });
  });

  it('has nothing to share without a hospital', () => {
    expect(getHospitalToShare({ hospitalName: null, instructions: 'ICU' })).toBeNull();
    expect(getHospitalToShare(undefined)).toBeNull();
  });
});

describe('getMessageDetails', () => {
  it('lists what a hospital card adds to its text', () => {
    const metadata = { name: 'Square Hospital', address: ' ', notes: 'ICU, 6th floor', latitude: 23.7 };

    expect(getMessageDetails({ messageType: 'HOSPITAL', metadata })).toEqual(['ICU, 6th floor']);
  });

  it('adds nothing to other messages', () => {
    expect(getMessageDetails({ messageType: 'TEXT', metadata: null })).toEqual([]);
    expect(getMessageDetails({ messageType: 'CONTACT', metadata: { phone: '+880' } })).toEqual([]);
  });
});

describe('getSharedPhone', () => {
  it('finds the number only in a shared contact', () => {
    const metadata = { phone: '+8801700000000' };

    expect(getSharedPhone({ messageType: 'CONTACT', metadata })).toBe('+8801700000000');
    expect(getSharedPhone({ messageType: 'TEXT', metadata })).toBeNull();
    expect(getSharedPhone({ messageType: 'CONTACT', metadata: null })).toBeNull();
  });
});
