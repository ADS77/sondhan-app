import {
  buildCompletionNotes,
  buildDisputeReason,
  canMarkComplete,
  canReviewDonation,
  getAcceptedDonorName,
  MAX_DONATION_TEXT_LENGTH,
} from '../donation-rules';

const request = {
  status: 'ACCEPTED' as const,
  acceptedDonorId: 'donor-1',
  requester: { id: 'requester-1' },
  acceptances: [
    { donorId: 'donor-2', donorName: 'Second Donor', status: 'ACTIVE' as const },
    { donorId: 'donor-1', donorName: 'First Donor', status: 'ACTIVE' as const },
    { donorId: 'donor-3', donorName: 'Third Donor', status: 'DONATED' as const },
  ],
};

describe('canMarkComplete', () => {
  it('allows every donor who accepted, not only the first', () => {
    expect(canMarkComplete(request, 'donor-1')).toBe(true);
    expect(canMarkComplete(request, 'donor-2')).toBe(true);
  });

  it('lets a donor donate while other units still need donors', () => {
    expect(canMarkComplete({ ...request, status: 'PENDING' }, 'donor-1')).toBe(true);
  });

  it('refuses a donor whose donation is already confirmed', () => {
    expect(canMarkComplete(request, 'donor-3')).toBe(false);
  });

  it('falls back to the accepted donor for requests without acceptances', () => {
    const legacy = { ...request, acceptances: [] };
    expect(canMarkComplete(legacy, 'donor-1')).toBe(true);
    expect(canMarkComplete(legacy, 'donor-2')).toBe(false);
  });

  it('refuses other users, other statuses and a missing session', () => {
    expect(canMarkComplete(request, 'stranger')).toBe(false);
    expect(canMarkComplete({ ...request, status: 'PENDING_APPROVAL' }, 'donor-1')).toBe(false);
    expect(canMarkComplete({ ...request, acceptedDonorId: undefined }, undefined)).toBe(false);
    expect(canMarkComplete(undefined, 'donor-1')).toBe(false);
  });
});

describe('canReviewDonation', () => {
  const awaiting = { ...request, status: 'PENDING_APPROVAL' as const };

  it('allows only the requester while the completion awaits approval', () => {
    expect(canReviewDonation(awaiting, 'requester-1')).toBe(true);
    expect(canReviewDonation(awaiting, 'donor-1')).toBe(false);
    expect(canReviewDonation(request, 'requester-1')).toBe(false);
    expect(canReviewDonation(awaiting, undefined)).toBe(false);
  });
});

describe('getAcceptedDonorName', () => {
  it('names the donor who was accepted, not the first in the list', () => {
    expect(getAcceptedDonorName(request)).toBe('First Donor');
  });

  it('names the donor just approved after the request moves on to the next one', () => {
    expect(getAcceptedDonorName(request, 'donor-3')).toBe('Third Donor');
  });

  it('falls back when the name is unknown', () => {
    expect(getAcceptedDonorName({ ...request, acceptances: [] })).toBe('Donor');
    expect(getAcceptedDonorName(undefined)).toBe('Donor');
  });
});

describe('buildCompletionNotes', () => {
  it('folds the hospital into the notes, which is the only field the backend stores', () => {
    expect(buildCompletionNotes(' City Hospital ', ' Ward 4 ')).toBe('Hospital: City Hospital\nWard 4');
  });

  it('omits empty parts', () => {
    expect(buildCompletionNotes('', 'Ward 4')).toBe('Ward 4');
    expect(buildCompletionNotes(' ', ' ')).toBeUndefined();
  });

  it('stays within the backend limit', () => {
    expect(buildCompletionNotes('H', 'x'.repeat(600))).toHaveLength(MAX_DONATION_TEXT_LENGTH);
  });
});

describe('buildDisputeReason', () => {
  it('appends the details so the backend keeps them', () => {
    expect(buildDisputeReason('Donor never arrived', ' Waited two hours ')).toBe(
      'Donor never arrived: Waited two hours'
    );
    expect(buildDisputeReason('Donor never arrived', ' ')).toBe('Donor never arrived');
  });

  it('stays within the backend limit', () => {
    expect(buildDisputeReason('Other', 'x'.repeat(600))).toHaveLength(MAX_DONATION_TEXT_LENGTH);
  });
});
