import { DISTRICTS, getOtherName } from '../bangladesh-locations';

/** Choices that are not upazilas: city corporations, and a part of Khulna city. */
const CITY_CHOICES = DISTRICTS.flatMap(({ name, cities }) =>
  cities.filter((city) => city === `${name} City` || (name === 'Khulna' && city === 'Daulatpur')),
);

describe('places in Bangladesh', () => {
  it('has all 64 districts and 503 upazilas', () => {
    expect(new Set(DISTRICTS.map(({ name }) => name)).size).toBe(64);
    expect(DISTRICTS).toHaveLength(64);
    expect(DISTRICTS.flatMap(({ cities }) => cities)).toHaveLength(503 + CITY_CHOICES.length);
  });

  it('lists no place twice in a district', () => {
    for (const { name, cities } of DISTRICTS) {
      expect([name, new Set(cities).size]).toEqual([name, cities.length]);
    }
  });
});

test('getOtherName knows the official names of districts and their main towns', () => {
  expect(getOtherName('Chittagong')).toBe('Chattogram');
  expect(getOtherName('Jessore Sadar')).toBe('Jashore Sadar');
  expect(getOtherName('Savar')).toBeUndefined();
});
