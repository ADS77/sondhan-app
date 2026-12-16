import type { ChatMessage, ShareHospitalInput } from '@/api/chat-api';
import type { BloodRequestView } from '@/api/requests-api';

type RequestPlace = Pick<BloodRequestView, 'hospitalName' | 'instructions'>;

/**
 * The hospital card for a chat, or null when the request names no hospital.
 * The request's coordinates and address are where the requester was when
 * creating it, not the hospital, so they are left out.
 */
export function getHospitalToShare(request: RequestPlace | undefined): ShareHospitalInput | null {
  if (!request?.hospitalName) return null;
  return { name: request.hospitalName, notes: request.instructions ?? undefined };
}

function textOf(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/** Details of a shared hospital that its one-line body leaves out. */
export function getMessageDetails(message: Pick<ChatMessage, 'messageType' | 'metadata'>): string[] {
  if (message.messageType !== 'HOSPITAL') return [];
  const { address, phone, notes } = message.metadata ?? {};
  return [address, phone, notes].map(textOf).filter((line): line is string => line !== null);
}

/** The number in a shared contact, to call with one tap. */
export function getSharedPhone(message: Pick<ChatMessage, 'messageType' | 'metadata'>): string | null {
  return message.messageType === 'CONTACT' ? textOf(message.metadata?.phone) : null;
}
