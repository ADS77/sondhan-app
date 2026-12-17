import type { Notification } from '@/api/notifications-api';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { getClosedNoticeText } from '@/features/requests/request-rules';

import {
  getBadgeNoticeText,
  getDisputeNoticeText,
  getDocumentNoticeText,
  getPointsNoticeText,
  getRatingNoticeText,
} from './notice-texts';

const REASON_CODE = /^[A-Z]+(_[A-Z]+)*$/;

/** " - too far" for the code TOO_FAR; a reason someone typed stays as it is. */
function formatReason(reason: string | undefined): string {
  if (!reason) {
    return '';
  }
  return ` - ${REASON_CODE.test(reason) ? reason.toLowerCase().replaceAll('_', ' ') : reason}`;
}

/** The sentence shown for a notification. Never shows ids or codes from the payload. */
export function getNotificationText(notification: Notification): string {
  const payload = notification.payload as Record<string, string>;
  const bloodGroup = formatBloodGroup(payload.bloodGroup);

  switch (notification.type) {
    case 'CHAT_MESSAGE':
      // What was written is only shown in the chat itself
      return `${payload.senderName || 'Someone'} sent you a message`;
    case 'CHAT_OPENED':
      return payload.initiatorName
        ? `Chat with ${payload.initiatorName} is now open`
        : 'A chat has been opened';
    case 'REQUEST_ACCEPTED':
      return payload.donorName
        ? `${payload.donorName} accepted your request. Chat is now open.`
        : 'A donor accepted your request';
    case 'DONOR_ALERT':
    case 'URGENT_REQUEST_ALERT':
      return payload.message || `New ${bloodGroup ?? 'blood'} request near you`;
    case 'DONATION_COMPLETED':
      return payload.donorName
        ? `${payload.donorName} marked the donation as completed. Please confirm.`
        : 'A donation was marked as completed';
    case 'DONATION_APPROVED':
      return payload.message || 'Your donation was confirmed. Thank you! You can now rate the requester.';
    case 'RATING_RECEIVED':
      return getRatingNoticeText(notification.payload);
    case 'POINTS_EARNED':
      return getPointsNoticeText(notification.payload);
    case 'BADGE_EARNED':
      return getBadgeNoticeText(notification.payload);
    case 'DONATION_DISPUTED':
      return 'The requester reported a problem with your donation. Tap for details.';
    case 'LOCATION_RECONFIRMATION':
      return "It's been a while since you updated your location. Update availability?";
    case 'DIGEST':
      return payload.message || 'You have new activity in your area';
    case 'DOCUMENT_VERIFIED':
      return getDocumentNoticeText(notification.payload);
    // V1 Release - New notification types
    case 'INVITATION_RECEIVED':
      return payload.requesterName
        ? `${payload.requesterName} needs ${bloodGroup ?? 'blood'}. Can you help?`
        : `New ${bloodGroup ?? 'blood'} donation request for you`;
    case 'INVITATION_DECLINED':
      return payload.donorName
        ? `${payload.donorName} declined your invitation${formatReason(payload.reason)}`
        : 'A donor declined your invitation';
    case 'INVITATION_EXPIRED':
      return payload.donorName
        ? `Invitation to ${payload.donorName} has expired`
        : 'An invitation has expired';
    case 'DONOR_QUESTION':
      return `${payload.donorName || 'A donor'} asked: "${payload.question || 'Tap to read the question'}"`;
    case 'QUESTION_ANSWERED':
      return `${payload.requesterName || 'The requester'} answered: "${payload.answer || 'Tap to read the answer'}"`;
    case 'DONATION_SCHEDULED':
      return payload.scheduledTime
        ? `Donation scheduled for ${new Date(payload.scheduledTime).toLocaleDateString()}`
        : 'A donation has been scheduled';
    case 'DONATION_REMINDER':
      return payload.scheduledTime
        ? `Reminder: Donation scheduled for ${new Date(payload.scheduledTime).toLocaleString()}`
        : 'Reminder: You have a scheduled donation soon';
    case 'REQUEST_EXPIRED':
      return 'Your blood request has expired. Create a new one if still needed.';
    case 'REQUEST_CLOSED':
      return getClosedNoticeText(payload);
    case 'DONOR_WITHDREW':
      return payload.donorName
        ? `${payload.donorName} withdrew from your request${formatReason(payload.reason)}`
        : 'A donor withdrew from your request';
    case 'DISPUTE_RESOLVED':
      return getDisputeNoticeText(notification.payload);
    default:
      return payload.message || 'You have a new notification';
  }
}
