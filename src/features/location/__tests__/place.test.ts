import { getPlaceErrors, matchPlace, roundCoordinates, withCity, withDistrict, type Place } from '../place';

const coordinates = { latitude: 23.85, longitude: 90.26 };

describe('matchPlace', () => {
  it('finds the district and city behind the names a phone returns', () => {
    expect(matchPlace({ city: 'Dhaka', subregion: 'Dhaka District' })).toEqual({ district: 'Dhaka', city: 'Dhaka City' });
    expect(matchPlace({ city: 'Savar', subregion: 'Dhaka District' })).toEqual({ district: 'Dhaka', city: 'Savar' });
    expect(matchPlace({ city: 'Chattogram', subregion: null })).toEqual({
      district: 'Chittagong',
      city: 'Chittagong City',
    });
  });

  it('leaves unknown parts empty instead of guessing', () => {
    expect(matchPlace({ city: 'Dhanmondi', subregion: 'Dhaka District' })).toEqual({ district: 'Dhaka', city: '' });
    expect(matchPlace({ city: 'Kolkata', subregion: 'Kolkata' })).toEqual({ district: '', city: '' });
    expect(matchPlace({})).toEqual({ district: '', city: '' });
  });
});

describe('changing the town', () => {
  const savar: Place = { district: 'Dhaka', city: 'Savar', coordinates };

  it('drops the device position, which is somewhere else', () => {
    expect(withCity(savar, 'Dhamrai').coordinates).toBeUndefined();
    expect(withDistrict(savar, 'Gazipur')).toEqual({ district: 'Gazipur', city: '' });
  });

  it('keeps it when the same town is picked again', () => {
    expect(withCity(savar, 'Savar').coordinates).toEqual(coordinates);
    expect(withDistrict(savar, 'Dhaka')).toEqual(savar);
  });

  it('keeps it while filling in a town we did not recognize', () => {
    const unknown: Place = { district: '', city: '', coordinates };
    expect(withCity(withDistrict(unknown, 'Dhaka'), 'Savar')).toEqual(savar);
  });
});

describe('getPlaceErrors', () => {
  it('names every missing part', () => {
    expect(getPlaceErrors({ district: '', city: '' })).toEqual({
      district: expect.any(String),
      city: expect.any(String),
    });
    expect(getPlaceErrors({ district: 'Dhaka', city: 'Savar' })).toEqual({});
  });
});

describe('roundCoordinates', () => {
  it('keeps the 6 decimals the backend accepts', () => {
    expect(roundCoordinates({ latitude: 23.74651234, longitude: 90.37604371 })).toEqual({
      latitude: 23.746512,
      longitude: 90.376044,
    });
  });
});
