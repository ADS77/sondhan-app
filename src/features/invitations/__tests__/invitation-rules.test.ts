import {
  canAskQuestion,
  getClosedInvitationText,
  getInviteNotice,
  getInvitationDisplayStatus,
  getRequestsToInviteTo,
} from '../invitation-rules';

const openQuestion = { question: 'Which ward?', answer: null };
const answeredQuestion = { question: 'Which ward?', answer: 'Ward 4' };

describe('getInvitationDisplayStatus', () => {
  it('shows a pending invitation with an unanswered question as a question', () => {
    expect(getInvitationDisplayStatus({ status: 'PENDING', latestQuestion: openQuestion })).toBe('QUESTION');
  });

  it('goes back to pending once the question is answered or was never asked', () => {
    expect(getInvitationDisplayStatus({ status: 'PENDING', latestQuestion: answeredQuestion })).toBe('PENDING');
    expect(getInvitationDisplayStatus({ status: 'PENDING' })).toBe('PENDING');
  });

  it('keeps the final answer even if a question was left open', () => {
    expect(getInvitationDisplayStatus({ status: 'ACCEPTED', latestQuestion: openQuestion })).toBe('ACCEPTED');
  });
});

describe('canAskQuestion', () => {
  it('allows one open question at a time', () => {
    expect(canAskQuestion(undefined)).toBe(true);
    expect(canAskQuestion(null)).toBe(true);
    expect(canAskQuestion(answeredQuestion)).toBe(true);
    expect(canAskQuestion(openQuestion)).toBe(false);
  });
});

describe('getClosedInvitationText', () => {
  it('explains why an invitation can no longer be answered', () => {
    expect(getClosedInvitationText('WITHDRAWN')).toContain('withdrawn');
    expect(getClosedInvitationText('EXPIRED')).toContain('expired');
    expect(getClosedInvitationText('DECLINED')).toContain('declined');
  });

  it('says nothing while it can be answered or was accepted', () => {
    expect(getClosedInvitationText('PENDING')).toBeNull();
    expect(getClosedInvitationText('ACCEPTED')).toBeNull();
    expect(getClosedInvitationText(undefined)).toBeNull();
  });
});

describe('getInviteNotice', () => {
  it('only claims success when the server sent an invitation', () => {
    expect(getInviteNotice(1)).toEqual({ sent: true, message: expect.stringContaining('Invitation sent') });
    expect(getInviteNotice(0)).toEqual({ sent: false, message: expect.stringContaining("can't be invited") });
  });
});

describe('getRequestsToInviteTo', () => {
  it('keeps requests that still need donors', () => {
    const requests = [
      { id: 'open', status: 'PENDING', remainingUnits: 1 },
      { id: 'reviewing', status: 'PENDING_APPROVAL', remainingUnits: 2 },
      { id: 'disputed', status: 'DISPUTED', remainingUnits: 1 },
      { id: 'full', status: 'PENDING_APPROVAL', remainingUnits: 0 },
      { id: 'accepted', status: 'ACCEPTED', remainingUnits: 0 },
      { id: 'cancelled', status: 'CANCELLED', remainingUnits: 1 },
      { id: 'expired', status: 'EXPIRED', remainingUnits: 1 },
    ];

    expect(getRequestsToInviteTo(requests).map((request) => request.id)).toEqual(['open', 'reviewing', 'disputed']);
    expect(getRequestsToInviteTo(undefined)).toEqual([]);
  });
});
