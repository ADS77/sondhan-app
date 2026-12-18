import {
  countActiveFilters,
  describeDonorRecord,
  NO_FILTERS,
  toFilterParams,
  toFilterRequest,
} from '../donor-filters';

describe('donor filters', () => {
  it('sends nothing extra by default', () => {
    expect(countActiveFilters(NO_FILTERS)).toBe(0);
    expect(toFilterParams(NO_FILTERS)).toEqual({});
    expect(toFilterRequest({})).toEqual({});
  });

  it('carries every choice through the route to the search', () => {
    const filters = { sort: 'RATING' as const, minRating: 4.5, minDonations: 3, reportChecked: true, recentLocation: true };

    expect(countActiveFilters(filters)).toBe(5);
    expect(toFilterRequest(toFilterParams(filters))).toEqual({
      sort: 'RATING',
      minRating: 4.5,
      minDonations: 3,
      documentVerifiedOnly: true,
      maxLocationAgeDays: 30,
    });
  });

  it('drops values the server would refuse', () => {
    expect(toFilterRequest({ sort: 'CHEAPEST', minRating: '9', minDonations: '1.5' })).toEqual({});
  });
});

describe('describeDonorRecord', () => {
  it('names the rating, donations and a confirmed blood group', () => {
    expect(describeDonorRecord({ rating: 4.83, ratingCount: 6, totalDonations: 1, documentVerified: true })).toBe(
      '★ 4.8 · 1 donation · Blood group confirmed',
    );
  });

  it('says nothing about a donor without ratings or a shown count', () => {
    expect(describeDonorRecord({ rating: 0, ratingCount: 0, totalDonations: null, documentVerified: false })).toBe('');
  });
});
