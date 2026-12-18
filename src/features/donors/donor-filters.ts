import type { NearbyDonorSearchRequest } from '@/api/donors-api';

export type DonorSort = 'NEAREST' | 'RATING' | 'DONATIONS';

/** Choices under "More filters" on the donor search. */
export type DonorFilterOptions = {
  sort: DonorSort;
  /** Stars; unrated donors are left out. */
  minRating?: number;
  /** Donors who keep their count private are left out. */
  minDonations?: number;
  /** Blood group confirmed by a blood report an admin approved. */
  reportChecked: boolean;
  /** Position confirmed within RECENT_LOCATION_DAYS. */
  recentLocation: boolean;
};

export const NO_FILTERS: DonorFilterOptions = { sort: 'NEAREST', reportChecked: false, recentLocation: false };

export const SORT_OPTIONS: { value: DonorSort; label: string }[] = [
  { value: 'NEAREST', label: 'Nearest' },
  { value: 'RATING', label: 'Best rated' },
  { value: 'DONATIONS', label: 'Most donations' },
];
export const RATING_OPTIONS = [4, 4.5] as const;
export const DONATION_OPTIONS = [1, 3, 5] as const;
export const RECENT_LOCATION_DAYS = 30;

/** Text, because it travels through the route. */
export type DonorFilterParams = {
  sort?: string;
  minRating?: string;
  minDonations?: string;
  reportChecked?: string;
  recentLocation?: string;
};

/** How many choices differ from the defaults, for the "More filters" label. */
export function countActiveFilters(filters: DonorFilterOptions): number {
  return [
    filters.sort !== 'NEAREST',
    filters.minRating !== undefined,
    filters.minDonations !== undefined,
    filters.reportChecked,
    filters.recentLocation,
  ].filter(Boolean).length;
}

export function toFilterParams(filters: DonorFilterOptions): DonorFilterParams {
  return {
    ...(filters.sort !== 'NEAREST' && { sort: filters.sort }),
    ...(filters.minRating !== undefined && { minRating: String(filters.minRating) }),
    ...(filters.minDonations !== undefined && { minDonations: String(filters.minDonations) }),
    ...(filters.reportChecked && { reportChecked: 'true' }),
    ...(filters.recentLocation && { recentLocation: 'true' }),
  };
}

type FilterRequest = Pick<
  NearbyDonorSearchRequest,
  'sort' | 'minRating' | 'minDonations' | 'documentVerifiedOnly' | 'maxLocationAgeDays'
>;

/** Route text to request fields; anything the server would refuse is left out. */
export function toFilterRequest(params: DonorFilterParams): FilterRequest {
  const sort = SORT_OPTIONS.find((option) => option.value === params.sort)?.value;
  const minRating = Number(params.minRating);
  const minDonations = Number(params.minDonations);
  return {
    ...(sort && sort !== 'NEAREST' && { sort }),
    ...(minRating >= 1 && minRating <= 5 && { minRating }),
    ...(Number.isInteger(minDonations) && minDonations >= 1 && minDonations <= 100 && { minDonations }),
    ...(params.reportChecked === 'true' && { documentVerifiedOnly: true }),
    ...(params.recentLocation === 'true' && { maxLocationAgeDays: RECENT_LOCATION_DAYS }),
  };
}

type DonorRecord = {
  rating?: number | null;
  ratingCount?: number | null;
  totalDonations?: number | null;
  documentVerified?: boolean | null;
};

/** Short line about a donor's record for a search result, empty when there is nothing to tell. */
export function describeDonorRecord(donor: DonorRecord): string {
  const parts: string[] = [];
  if (donor.ratingCount && donor.rating) {
    parts.push(`★ ${donor.rating.toFixed(1)}`);
  }
  if (donor.totalDonations) {
    parts.push(`${donor.totalDonations} donation${donor.totalDonations === 1 ? '' : 's'}`);
  }
  if (donor.documentVerified) {
    parts.push('Blood group confirmed');
  }
  return parts.join(' · ');
}
