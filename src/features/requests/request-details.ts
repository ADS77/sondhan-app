import type { BloodRequestView, CreateBloodRequestDto } from '@/api/requests-api';
import { COUNTRY, roundCoordinates, type Coordinates } from '@/features/location/place';

/** Backend column limits. */
export const HOSPITAL_MAX_LENGTH = 200;
export const PATIENT_NAME_MAX_LENGTH = 100;
export const INSTRUCTIONS_MAX_LENGTH = 300;

/** What the request form hands to the review screen. Route params are always strings. */
export type RequestFormParams = {
  bloodGroup: CreateBloodRequestDto['neededBloodGroup'];
  units: string;
  urgency: CreateBloodRequestDto['urgency'];
  hospital?: string;
  city: string;
  district: string;
  address?: string;
  instructions?: string;
  message?: string;
  /** Only when the requester is at the hospital; otherwise the server looks it up. */
  latitude?: string;
  longitude?: string;
  patientName?: string;
  neededByDate?: string;
};

function trimmedOrUndefined(text?: string): string | undefined {
  return text?.trim() || undefined;
}

function toCoordinates(latitude?: string, longitude?: string): Coordinates | undefined {
  if (!latitude || !longitude) {
    return undefined;
  }
  const coordinates = { latitude: Number(latitude), longitude: Number(longitude) };
  return Number.isFinite(coordinates.latitude) && Number.isFinite(coordinates.longitude)
    ? roundCoordinates(coordinates)
    : undefined;
}

export function toCreateRequestPayload(form: RequestFormParams): CreateBloodRequestDto {
  return {
    neededBloodGroup: form.bloodGroup,
    quantity: parseInt(form.units, 10),
    urgency: form.urgency,
    geoLocation: {
      city: form.city.trim(),
      district: trimmedOrUndefined(form.district),
      country: COUNTRY,
      address: trimmedOrUndefined(form.address),
      ...toCoordinates(form.latitude, form.longitude),
    },
    message: trimmedOrUndefined(form.message),
    hospitalName: trimmedOrUndefined(form.hospital),
    patientName: trimmedOrUndefined(form.patientName),
    instructions: trimmedOrUndefined(form.instructions),
    neededBy: form.neededByDate || undefined,
  };
}

export function getHospitalError(hospital: string): string | null {
  return hospital.trim() ? null : 'Please enter the hospital or clinic name so donors know where to go.';
}

/** Most precise place we know. Requests made before hospitals were stored only have an address or city. */
export function getRequestPlace(request: {
  hospitalName?: BloodRequestView['hospitalName'];
  location: Pick<BloodRequestView['location'], 'address' | 'city'>;
}): string {
  return request.hospitalName || request.location.address || request.location.city;
}

const DAYS_WITH_CLEAR_WEEKDAY = 6;
const DAY_MS = 24 * 60 * 60 * 1000;

/** With weekday and date: "Fri, Dec 18, 12:22 AM". */
export function formatRequestTime(isoTime: string): string {
  return new Date(isoTime).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** "Fri 12:22 AM" in the coming days, otherwise with the date: "Dec 28, 12:22 AM". */
function formatDeadline(deadline: Date, now: Date): string {
  const msAhead = deadline.getTime() - now.getTime();
  const isWeekdayClear = msAhead >= 0 && msAhead < DAYS_WITH_CLEAR_WEEKDAY * DAY_MS;
  return deadline.toLocaleString('en-US', {
    ...(isWeekdayClear ? { weekday: 'short' } : { month: 'short', day: 'numeric' }),
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** When the blood is needed. Older requests only know how long they stay open. */
export function getRequestDeadlineText(
  request: Pick<BloodRequestView, 'neededBy' | 'expiresAt'>,
  now: Date = new Date(),
): string {
  return request.neededBy
    ? `Needed by ${formatDeadline(new Date(request.neededBy), now)}`
    : `Open until ${formatDeadline(new Date(request.expiresAt), now)}`;
}
