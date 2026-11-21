import {
  bloodRequestListResponseSchema,
  bloodRequestSchema,
  type BloodRequest,
  type BloodRequestListResponse,
  type CreateBloodRequestRequest,
  type UpdateBloodRequestRequest,
} from './schemas';
import mockData from './mock-data/requests.json';

/**
 * Blood Request API
 *
 * CRUD operations for blood donation requests.
 * Currently using mock data - will be replaced with real API calls.
 */

/** Simulated network delay */
const MOCK_DELAY = 500;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Get all blood requests (filtered by status if provided).
 *
 * @param status - Optional status filter
 * @returns List of blood requests
 */
export async function getBloodRequests(
  status?: string
): Promise<BloodRequestListResponse> {
  await delay(MOCK_DELAY);

  let filteredRequests = mockData.requests;

  if (status && status !== 'all') {
    filteredRequests = mockData.requests.filter((req) => req.status === status);
  }

  const response = {
    requests: filteredRequests,
    totalCount: filteredRequests.length,
  };

  return bloodRequestListResponseSchema.parse(response);
}

/**
 * Get a single blood request by ID.
 *
 * @param id - Request ID
 * @returns Blood request details
 */
export async function getBloodRequestById(id: string): Promise<BloodRequest> {
  await delay(MOCK_DELAY);

  const request = mockData.requests.find((req) => req.id === id);

  if (!request) {
    throw new Error(`Blood request with ID ${id} not found`);
  }

  return bloodRequestSchema.parse(request);
}

/**
 * Get blood requests for the current user.
 *
 * @param userId - User ID
 * @param status - Optional status filter
 * @returns List of user's blood requests
 */
export async function getMyBloodRequests(
  userId: string,
  status?: string
): Promise<BloodRequestListResponse> {
  await delay(MOCK_DELAY);

  let filteredRequests = mockData.requests.filter((req) => req.userId === userId);

  if (status && status !== 'all') {
    filteredRequests = filteredRequests.filter((req) => req.status === status);
  }

  const response = {
    requests: filteredRequests,
    totalCount: filteredRequests.length,
  };

  return bloodRequestListResponseSchema.parse(response);
}

/**
 * Get nearby active blood requests.
 *
 * @param latitude - User latitude
 * @param longitude - User longitude
 * @param radiusKm - Search radius in kilometers
 * @returns List of nearby active requests
 */
export async function getNearbyBloodRequests(
  latitude: number,
  longitude: number,
  radiusKm: number = 10
): Promise<BloodRequestListResponse> {
  await delay(MOCK_DELAY);

  // Mock: Return all active requests (in reality, would filter by distance)
  const activeRequests = mockData.requests.filter((req) => req.status === 'active');

  const response = {
    requests: activeRequests,
    totalCount: activeRequests.length,
  };

  return bloodRequestListResponseSchema.parse(response);
}

/**
 * Create a new blood request.
 *
 * @param request - Create request payload
 * @returns Created blood request
 */
export async function createBloodRequest(
  request: CreateBloodRequestRequest
): Promise<BloodRequest> {
  await delay(MOCK_DELAY);

  // Mock: Create a new request with generated ID
  const newRequest: BloodRequest = {
    id: `req-${Date.now()}`,
    userId: 'current-user-id', // Would come from auth context
    bloodGroup: request.blood_group,
    units: request.units,
    urgency: request.urgency,
    status: 'active',
    hospital: request.hospital,
    location: {
      address: request.location.address ?? null,
      city: request.location.city,
      district: request.location.district ?? null,
      latitude: request.location.latitude ?? null,
      longitude: request.location.longitude ?? null,
    },
    requiredBy: request.required_by ?? null,
    message: request.message ?? null,
    contactPreference: request.contact_preference ?? 'both',
    isPublic: request.is_public ?? true,
    responseCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: null,
  };

  return bloodRequestSchema.parse(newRequest);
}

/**
 * Update an existing blood request.
 *
 * @param id - Request ID
 * @param updates - Update payload
 * @returns Updated blood request
 */
export async function updateBloodRequest(
  id: string,
  updates: UpdateBloodRequestRequest
): Promise<BloodRequest> {
  await delay(MOCK_DELAY);

  const existingRequest = mockData.requests.find((req) => req.id === id);

  if (!existingRequest) {
    throw new Error(`Blood request with ID ${id} not found`);
  }

  // Mock: Merge updates with existing request
  const updatedRequest: BloodRequest = {
    ...existingRequest,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  return bloodRequestSchema.parse(updatedRequest);
}

/**
 * Delete a blood request.
 *
 * @param id - Request ID
 */
export async function deleteBloodRequest(id: string): Promise<void> {
  await delay(MOCK_DELAY);

  const index = mockData.requests.findIndex((req) => req.id === id);

  if (index === -1) {
    throw new Error(`Blood request with ID ${id} not found`);
  }

  // Mock: Would actually delete the request
  // In real implementation, this would call the backend API
}

/**
 * Cancel a blood request (sets status to 'cancelled').
 *
 * @param id - Request ID
 * @returns Updated blood request
 */
export async function cancelBloodRequest(id: string): Promise<BloodRequest> {
  return updateBloodRequest(id, { status: 'cancelled' });
}

/**
 * Mark a blood request as fulfilled.
 *
 * @param id - Request ID
 * @returns Updated blood request
 */
export async function fulfillBloodRequest(id: string): Promise<BloodRequest> {
  return updateBloodRequest(id, { status: 'fulfilled' });
}
