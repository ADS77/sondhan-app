import { z } from 'zod';

import { BLOOD_GROUPS, type BloodGroup } from '@/types/domain';

export const bloodGroupSchema = z.enum(BLOOD_GROUPS);

/** Wire shape of `TokenResponse`. The TTL key is the backend's serialized name. */
export const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  token_type: z.string().optional(),
  otp_expires_in_seconds: z.number().nonnegative().optional(),
  username: z.string().optional(),
  userId: z.string().optional(),
  authorities: z.array(z.string()).optional(),
});

export type TokenResponse = z.infer<typeof tokenResponseSchema>;

/** App-facing token pair; storage and transport use camelCase. */
export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

export function toTokenPair(response: TokenResponse): TokenPair {
  return {
    accessToken: response.access_token,
    refreshToken: response.refresh_token,
  };
}

export const authResponseSchema = z.object({
  username: z.string(),
  token_response: tokenResponseSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

export const otpSentResponseSchema = z.object({
  user_id: z.string().min(1),
  message: z.string(),
  otp_expires_in_seconds: z.number().nonnegative().optional(),
});

export type OtpSentResponse = z.infer<typeof otpSentResponseSchema>;

export const resetCodeSentSchema = z.object({
  otp_expires_in_seconds: z.number().nonnegative().optional(),
});

export const passwordResetSchema = z.object({
  resetToken: z.string().min(1),
});

const locationSchema = z.object({
  address: z.string().nullish(),
  city: z.string().nullish(),
  district: z.string().nullish(),
  country: z.string().nullish(),
  zipcode: z.string().nullish(),
  latitude: z.number().nullish(),
  longitude: z.number().nullish(),
  geoStatus: z.string().nullish(),
  geoUpdatedAt: z.string().nullish(),
});

/**
 * Wire shape of `UserProfileDto` (the caller's own profile). Fields may be
 * omitted by the global NON_NULL Jackson setting, hence `nullish()`.
 */
export const userProfileSchema = z.object({
  id: z.string().min(1),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  bloodGroup: bloodGroupSchema.nullish(),
  roles: z.array(z.string()).default([]),
  isVerified: z.boolean().nullish(),
  /** An admin approved this person's blood report. */
  documentVerified: z.boolean().nullish(),
  isAvailable: z.boolean().nullish(),
  rating: z.number().nullish(),
  ratingCount: z.number().nullish(),
  totalDonations: z.number().nullish(),
  lastDonationDate: z.string().nullish(),
  imageUrl: z.string().nullish(),
  memberSince: z.string().nullish(),
  location: locationSchema.nullish(),
});

export type UserProfile = z.infer<typeof userProfileSchema>;

export type RegisterGeoLocation = {
  address?: string;
  city: string;
  district?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  zipcode?: string;
};

/** Wire shape of `RegisterRequest` (snake_case per the backend DTO). */
export type RegisterRequest = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password: string;
  blood_group: BloodGroup;
  geo_location: RegisterGeoLocation;
  /** False for people who only want to request blood. */
  is_available: boolean;
};

/** Location in search results (exact coordinates from backend). */
const searchLocationSchema = z.object({
  address: z.string().nullish(),
  city: z.string().nullish(),
  district: z.string().nullish(),
  latitude: z.number(),
  longitude: z.number(),
  zipcode: z.string().nullish(),
});

/** Donor document from search results. */
export const donorSearchDocumentSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  bloodGroup: bloodGroupSchema.nullish(),
  roles: z.array(z.string()).default([]),
  isVerified: z.boolean().nullish(),
  isAvailable: z.boolean().nullish(),
  location: searchLocationSchema.nullish(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
  geoUpdatedAt: z.number().nullish(),
});

export type DonorSearchDocument = z.infer<typeof donorSearchDocumentSchema>;

/** Response from nearby donor search. */
export const donorSearchResponseSchema = z.object({
  donors: z.array(donorSearchDocumentSchema),
  totalHits: z.number().nonnegative(),
  timeMs: z.number().nonnegative().optional(),
  latitude: z.number(),
  longitude: z.number(),
  searchRadiusKm: z.number().nonnegative(),
  expansions: z.number().nonnegative().optional(),
});

export type NearbyDonorSearchResponse = z.infer<typeof donorSearchResponseSchema>;

/** Request for nearby donor search. */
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
  length?: number;
};

/** Blood Request Status */
export const bloodRequestStatusSchema = z.enum(['active', 'fulfilled', 'cancelled', 'expired']);
export type BloodRequestStatus = z.infer<typeof bloodRequestStatusSchema>;

/** Blood Request Urgency */
export const bloodRequestUrgencySchema = z.enum(['emergency', 'within-24h', 'scheduled']);
export type BloodRequestUrgency = z.infer<typeof bloodRequestUrgencySchema>;

/** Blood Request schema */
export const bloodRequestSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  bloodGroup: bloodGroupSchema,
  units: z.number().int().positive(),
  urgency: bloodRequestUrgencySchema,
  status: bloodRequestStatusSchema,
  hospital: z.string().min(1),
  location: z.object({
    address: z.string().nullish(),
    city: z.string(),
    district: z.string().nullish(),
    latitude: z.number().nullish(),
    longitude: z.number().nullish(),
  }),
  requiredBy: z.string().nullish(), // ISO date string
  message: z.string().nullish(),
  contactPreference: z.enum(['phone', 'message', 'both']).default('both'),
  isPublic: z.boolean().default(true),
  responseCount: z.number().int().nonnegative().default(0),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string().nullish(), // ISO date string
});

export type BloodRequest = z.infer<typeof bloodRequestSchema>;

/** Create Blood Request Request */
export type CreateBloodRequestRequest = {
  blood_group: BloodGroup;
  units: number;
  urgency: BloodRequestUrgency;
  hospital: string;
  location: {
    address?: string;
    city: string;
    district?: string;
    latitude?: number;
    longitude?: number;
  };
  required_by?: string; // ISO date string
  message?: string;
  contact_preference?: 'phone' | 'message' | 'both';
  is_public?: boolean;
};

/** Update Blood Request Request */
export type UpdateBloodRequestRequest = {
  units?: number;
  urgency?: BloodRequestUrgency;
  hospital?: string;
  required_by?: string;
  message?: string;
  status?: BloodRequestStatus;
};

/** Blood Request List Response */
export const bloodRequestListResponseSchema = z.object({
  requests: z.array(bloodRequestSchema),
  totalCount: z.number().nonnegative(),
  page: z.number().nonnegative().optional(),
  pageSize: z.number().nonnegative().optional(),
});

export type BloodRequestListResponse = z.infer<typeof bloodRequestListResponseSchema>;

/** Notification Type */
export const notificationTypeSchema = z.enum([
  'request_response',
  'donation_reminder',
  'request_urgent',
  'request_fulfilled',
  'new_message',
  'verification_approved',
  'donation_confirmed',
  'general',
]);
export type NotificationType = z.infer<typeof notificationTypeSchema>;

/** Notification schema */
export const notificationSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  type: notificationTypeSchema,
  title: z.string().min(1),
  message: z.string().min(1),
  data: z.record(z.string(), z.unknown()).default({}),
  isRead: z.boolean().default(false),
  createdAt: z.string(), // ISO date string
});

export type Notification = z.infer<typeof notificationSchema>;

/** Notification List Response */
export const notificationListResponseSchema = z.object({
  notifications: z.array(notificationSchema),
  totalCount: z.number().nonnegative(),
  unreadCount: z.number().nonnegative(),
});

export type NotificationListResponse = z.infer<typeof notificationListResponseSchema>;

/** Chat Message schema */
export const chatMessageSchema = z.object({
  id: z.string().min(1),
  chatId: z.string().min(1),
  senderId: z.string().min(1),
  text: z.string().min(1),
  timestamp: z.string(), // ISO date string
  isRead: z.boolean().default(false),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

/** Conversation schema */
export const conversationSchema = z.object({
  id: z.string().min(1),
  participantId: z.string().min(1),
  participantName: z.string().min(1),
  participantBloodGroup: bloodGroupSchema.nullish(),
  participantImageUrl: z.string().nullish(),
  participantIsVerified: z.boolean().default(false),
  lastMessage: z.object({
    text: z.string().min(1),
    senderId: z.string().min(1),
    timestamp: z.string(),
    isRead: z.boolean().default(false),
  }),
  unreadCount: z.number().int().nonnegative().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Conversation = z.infer<typeof conversationSchema>;

/** Conversation List Response */
export const conversationListResponseSchema = z.object({
  conversations: z.array(conversationSchema),
  totalCount: z.number().nonnegative(),
  totalUnreadCount: z.number().nonnegative(),
});

export type ConversationListResponse = z.infer<typeof conversationListResponseSchema>;

/** Send Message Request */
export type SendMessageRequest = {
  chat_id: string;
  text: string;
};
