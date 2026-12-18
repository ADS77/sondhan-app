import { formatRequestTime, getHospitalError, getRequestDeadlineText, getRequestPlace, toCreateRequestPayload, type RequestFormParams } from '../request-details';

const form: RequestFormParams = {
  bloodGroup: 'A_POSITIVE',
  units: '3',
  urgency: 'URGENT',
  hospital: ' Square Hospital ',
  city: 'Dhaka',
  district: 'Dhaka',
  address: 'Panthapath',
  instructions: 'ICU, 6th floor',
  message: 'Please help',
  latitude: '23.74651234',
  longitude: '90.37604321',
  patientName: 'Mr. Karim',
  neededByDate: '2026-12-20T10:00:00.000Z',
};

describe('toCreateRequestPayload', () => {
  it('sends everything typed in the form', () => {
    expect(toCreateRequestPayload(form)).toEqual({
      neededBloodGroup: 'A_POSITIVE',
      quantity: 3,
      urgency: 'URGENT',
      geoLocation: {
        city: 'Dhaka',
        district: 'Dhaka',
        country: 'Bangladesh',
        address: 'Panthapath',
        latitude: 23.746512,
        longitude: 90.376043,
      },
      message: 'Please help',
      hospitalName: 'Square Hospital',
      patientName: 'Mr. Karim',
      instructions: 'ICU, 6th floor',
      neededBy: '2026-12-20T10:00:00.000Z',
    });
  });

  it('sends no position when the requester is not at the hospital', () => {
    const { geoLocation } = toCreateRequestPayload({ ...form, latitude: undefined, longitude: undefined });

    expect(geoLocation).not.toHaveProperty('latitude');
    expect(geoLocation).not.toHaveProperty('longitude');
  });

  it('leaves out optional fields that are blank', () => {
    const payload = toCreateRequestPayload({ ...form, patientName: '  ', instructions: '', message: undefined });

    expect(payload.patientName).toBeUndefined();
    expect(payload.instructions).toBeUndefined();
    expect(payload.message).toBeUndefined();
  });
});

describe('getHospitalError', () => {
  it('requires a hospital name', () => {
    expect(getHospitalError('   ')).toMatch(/hospital/i);
    expect(getHospitalError('Square Hospital')).toBeNull();
  });
});

describe('getRequestPlace', () => {
  const location = { city: 'Dhaka', address: 'Panthapath' };

  it('prefers the hospital, then the address, then the city', () => {
    expect(getRequestPlace({ hospitalName: 'Square Hospital', location })).toBe('Square Hospital');
    expect(getRequestPlace({ hospitalName: null, location })).toBe('Panthapath');
    expect(getRequestPlace({ location: { city: 'Dhaka', address: '' } })).toBe('Dhaka');
  });
});

test('formatRequestTime shows weekday, date and time', () => {
  const time = formatRequestTime(new Date(2026, 11, 18, 0, 22).toISOString());
  expect(time.replace(/\s/g, ' ')).toBe('Fri, Dec 18, 12:22 AM');
});

describe('getRequestDeadlineText', () => {
  const now = new Date(2026, 11, 17, 20, 0);
  const expiresAt = new Date(2026, 11, 20, 20, 0).toISOString();
  // Intl may put a narrow no-break space before AM/PM
  const textFor = (neededBy: Date | null) =>
    getRequestDeadlineText({ neededBy: neededBy?.toISOString() ?? null, expiresAt }, now).replace(/\s/g, ' ');

  test('shows when the blood is needed, not when the request expires', () => {
    expect(textFor(new Date(2026, 11, 18, 0, 22))).toBe('Needed by Fri 12:22 AM');
  });

  test('shows the date when the weekday alone would be unclear', () => {
    expect(textFor(new Date(2026, 11, 28, 9, 0))).toBe('Needed by Dec 28, 9:00 AM');
    expect(textFor(new Date(2026, 11, 16, 9, 0))).toBe('Needed by Dec 16, 9:00 AM');
  });

  test('shows how long an older request without a needed time is open', () => {
    expect(textFor(null)).toBe('Open until Sun 8:00 PM');
  });
});
