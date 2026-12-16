import type { BloodRequestView, CreateBloodRequestDto } from '@/api/requests-api';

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
  district?: string;
  address?: string;
  instructions?: string;
  message?: string;
  latitude: string;
  longitude: string;
  patientName?: string;
  neededByDate?: string;
};

function trimmedOrUndefined(text?: string): string | undefined {
  return text?.trim() || undefined;
}

/** The backend accepts at most 6 decimal places. */
function toCoordinate(value: string): number {
  return Math.round(parseFloat(value) * 1_000_000) / 1_000_000;
}

export function toCreateRequestPayload(form: RequestFormParams): CreateBloodRequestDto {
  return {
    neededBloodGroup: form.bloodGroup,
    quantity: parseInt(form.units, 10),
    urgency: form.urgency,
    geoLocation: {
      city: form.city.trim(),
      district: trimmedOrUndefined(form.district),
      address: trimmedOrUndefined(form.address),
      latitude: toCoordinate(form.latitude),
      longitude: toCoordinate(form.longitude),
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
