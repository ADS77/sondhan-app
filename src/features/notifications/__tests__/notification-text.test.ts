import type { Notification, NotificationType } from '@/api/notifications-api';

import { getNotificationText } from '../notification-text';

const textFor = (type: NotificationType, payload: Record<string, unknown>) =>
  getNotificationText({ type, payload } as Notification);

describe('getNotificationText', () => {
  it('does not show the id of the accepted request', () => {
    expect(textFor('REQUEST_ACCEPTED', { donorName: 'Miraz', requestId: '372d8c86-0e9b-4f7c-92a4-96b65655dc58' })).toBe(
      'Miraz accepted your request. Chat is now open.',
    );
  });

  it('does not show what was written in a chat', () => {
    expect(textFor('CHAT_MESSAGE', { senderName: 'Firoz', preview: 'Which floor?' })).toBe('Firoz sent you a message');
  });

  it('shows blood groups the way people write them', () => {
    expect(textFor('URGENT_REQUEST_ALERT', { bloodGroup: 'AB_POSITIVE' })).toBe('New AB+ request near you');
    expect(textFor('URGENT_REQUEST_ALERT', {})).toBe('New blood request near you');
    expect(textFor('INVITATION_RECEIVED', { requesterName: 'Firoz', bloodGroup: 'B_POSITIVE' })).toBe(
      'Firoz needs B+. Can you help?',
    );
  });

  it('shows reason codes as words and typed reasons unchanged', () => {
    expect(textFor('DONOR_WITHDREW', { donorName: 'Miraz', reason: 'SCHEDULE_CONFLICT' })).toBe(
      'Miraz withdrew from your request - schedule conflict',
    );
    expect(textFor('INVITATION_DECLINED', { donorName: 'Miraz', reason: 'I am in Sylhet' })).toBe(
      'Miraz declined your invitation - I am in Sylhet',
    );
    expect(textFor('DONOR_WITHDREW', { donorName: 'Miraz', reason: '' })).toBe('Miraz withdrew from your request');
  });
});
