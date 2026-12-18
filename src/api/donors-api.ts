import type { BloodGroup } from '@/types/domain';

import { apiClient } from './client';
import { parsePayload, unwrapEnvelope } from './envelope';
import { z } from 'zod';

/**
 * Donor Search API
 *
 * Endpoints:
 * - POST /api/search/donors/nearby - Search for nearby donors
 * - GET /api/search/places - Coordinates of a town
 * - GET /api/donors/:id - Get donor detail
 */

/** Nearby donor search request */
export type NearbyDonorSearchRequest = {
  latitude: number;
  longitude: number;
  bloodGroup?: BloodGroup;
  isVerified?: boolean;
  isAvailable?: boolean;
  initialRadiusKm?: number;
  radiusStepKm?: number;
  maxRadiusKm?: number;
  maxExpansions?: number;
  maxLocationAgeDays?: number;
  /** Also find donors of groups the patient can receive when fewer than minDonors of the group are found */
  includeCompatible?: boolean;
  minDonors?: number;
  /** Stars; unrated donors are left out */
  minRating?: number;
  /** Donors who keep their count private are left out */
  minDonations?: number;
  /** Only donors whose blood report an admin approved */
  documentVerifiedOnly?: boolean;
  sort?: 'NEAREST' | 'RATING' | 'DONATIONS';
  length?: number;
};

/** Donor search document from Elasticsearch */
const donorSearchDocumentSchema = z.object({
  id: z.string(),
  name: z.string(),
  bloodGroup: z.enum([
    'A_POSITIVE',
    'A_NEGATIVE',
    'B_POSITIVE',
    'B_NEGATIVE',
    'AB_POSITIVE',
    'AB_NEGATIVE',
    'O_POSITIVE',
    'O_NEGATIVE',
  ]),
  roles: z.array(z.string()).optional(),
  isVerified: z.boolean(),
  isAvailable: z.boolean(),
  location: z.object({
    address: z.string().optional(),
    city: z.string(),
    district: z.string().optional(),
    latitude: z.number(),
    longitude: z.number(),
    zipcode: z.string().optional(),
  }),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  geoUpdatedAt: z.number().optional(),
  rating: z.number().nullish(),
  ratingCount: z.number().nullish(),
  /** Missing when the donor keeps the count private */
  totalDonations: z.number().nullish(),
  documentVerified: z.boolean().nullish(),
});

export type DonorSearchDocument = z.infer<typeof donorSearchDocumentSchema>;

/** Nearby donor search response */
const nearbyDonorSearchResponseSchema = z.object({
  donors: z.array(donorSearchDocumentSchema),
  totalHits: z.number(),
  timeMs: z.number(),
  latitude: z.number(),
  longitude: z.number(),
  searchRadiusKm: z.number(),
  expansions: z.number(),
  /** Other groups the patient can receive, same radius; empty unless asked for */
  compatibleDonors: z.array(donorSearchDocumentSchema).default([]),
});

export type NearbyDonorSearchResponse = z.infer<typeof nearbyDonorSearchResponseSchema>;

/** Home dashboard request */
export type HomeDashboardRequest = {
  latitude: number;
  longitude: number;
  maxRadiusKm?: number;
  nearbyDonorLimit?: number;
};

/** Home dashboard response - combines nearby donors and blood group counts */
const homeDashboardResponseSchema = z.object({
  nearbyDonors: z.array(donorSearchDocumentSchema),
  totalNearbyDonors: z.number(),
  bloodGroupCounts: z.record(z.string(), z.number()),
  latitude: z.number(),
  longitude: z.number(),
  searchRadiusKm: z.number(),
  timeMs: z.number(),
});

export type HomeDashboardResponse = z.infer<typeof homeDashboardResponseSchema>;

/** Donor detail schema */
const donorDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  bloodGroup: z.enum([
    'A_POSITIVE',
    'A_NEGATIVE',
    'B_POSITIVE',
    'B_NEGATIVE',
    'AB_POSITIVE',
    'AB_NEGATIVE',
    'O_POSITIVE',
    'O_NEGATIVE',
  ]),
  isVerified: z.boolean(),
  /** An admin approved this donor's blood report. */
  documentVerified: z.boolean().default(false),
  isAvailable: z.boolean(),
  rating: z.number().nullish(),
  ratingCount: z.number().nullish(),
  totalDonations: z.number().nullish(),
  /** Titles; empty when the donor keeps the donation count private. */
  badges: z.array(z.string()).default([]),
  city: z.string().nullish(),
  district: z.string().nullish(),
  country: z.string().nullish(),
  imageUrl: z.string().nullish(),
  memberSince: z.string().nullish(),
});

export type DonorDetail = z.infer<typeof donorDetailSchema>;

/**
 * Search for nearby donors (requires auth).
 * Uses expansion walk algorithm to search incrementally larger radii.
 *
 * @param request - Search parameters
 * @returns Nearby donors with search metadata
 */
export async function searchNearbyDonors(
  request: NearbyDonorSearchRequest
): Promise<NearbyDonorSearchResponse> {
  const response = await apiClient.post('/api/search/donors/nearby', request);
  return parsePayload(unwrapEnvelope(response.data), nearbyDonorSearchResponseSchema);
}

/**
 * Get home dashboard data - nearby donors AND blood group stats in one call.
 * This reduces API round trips and improves home page load time.
 *
 * @param request - Dashboard parameters
 * @returns Combined nearby donors and blood group counts
 */
export async function getHomeDashboard(
  request: HomeDashboardRequest
): Promise<HomeDashboardResponse> {
  const response = await apiClient.post('/api/search/home-dashboard', request);
  return parsePayload(unwrapEnvelope(response.data), homeDashboardResponseSchema);
}

/**
 * Get donor detail by ID (requires auth).
 * Returns privacy-safe information (no email/phone, no exact coordinates).
 *
 * @param donorId - Donor user ID
 * @returns Donor detail
 */
export async function getDonorDetail(donorId: string): Promise<DonorDetail> {
  const response = await apiClient.get(`/api/donors/${donorId}`);
  return parsePayload(unwrapEnvelope(response.data), donorDetailSchema);
}

const coordinatesSchema = z.object({ latitude: z.number(), longitude: z.number() });

export type PlaceCoordinates = z.infer<typeof coordinatesSchema>;

/** The middle of a town, for a search somewhere else than at the user's position. */
export async function locatePlace(city: string, district: string): Promise<PlaceCoordinates> {
  const response = await apiClient.get('/api/search/places', { params: { city, district } });
  return parsePayload(unwrapEnvelope(response.data), coordinatesSchema);
}

export const donorsApi = {
  locatePlace,
  searchNearbyDonors,
  getHomeDashboard,
  getDonorDetail,
};
