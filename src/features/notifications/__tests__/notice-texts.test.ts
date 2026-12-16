import { getDisputeNoticeText, getDocumentNoticeText, getPointsNoticeText, getRatingNoticeText } from '../notice-texts';

describe('getRatingNoticeText', () => {
  it('names the person who gave the stars, not the reader', () => {
    expect(getRatingNoticeText({ role: 'DONOR', stars: 5 })).toBe('The requester gave you 5 of 5 stars.');
    expect(getRatingNoticeText({ role: 'REQUESTER', stars: 2 })).toBe('The donor gave you 2 of 5 stars.');
  });

  it('works without the number of stars', () => {
    expect(getRatingNoticeText({ role: 'DONOR' })).toBe('The requester rated you.');
  });
});

describe('getPointsNoticeText', () => {
  it('names the number of points', () => {
    expect(getPointsNoticeText({ points: 175 })).toBe('You earned 175 points. Thank you!');
  });
});

describe('getDocumentNoticeText', () => {
  it('does not call a rejected document verified', () => {
    expect(getDocumentNoticeText({ docType: 'BLOOD_REPORT', decision: 'REJECTED' })).toContain('not accepted');
    expect(getDocumentNoticeText({ docType: 'BLOOD_REPORT', decision: 'APPROVED' })).toBe(
      'Your blood report has been verified'
    );
  });
});

describe('getDisputeNoticeText', () => {
  it('tells each person what the decision means for them', () => {
    const rejected = { resolution: 'REJECTED', note: 'No proof' };

    expect(getDisputeNoticeText({ ...rejected, role: 'DONOR' })).toBe(
      'Our team could not confirm your donation, so it does not count. Reason: No proof'
    );
    expect(getDisputeNoticeText({ ...rejected, role: 'REQUESTER', requestStatus: 'CANCELLED' })).toContain(
      'Your request is closed. Create a new one if you still need blood. Reason: No proof'
    );
    expect(getDisputeNoticeText({ ...rejected, role: 'REQUESTER', requestStatus: 'PENDING' })).toContain(
      'open for other donors again'
    );
    expect(getDisputeNoticeText({ resolution: 'APPROVED', role: 'REQUESTER', note: '' })).toBe(
      'Our team checked the donation you disputed and confirmed it.'
    );
  });
});
