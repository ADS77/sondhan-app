import { getDocumentNoticeText, getPointsNoticeText, getRatingNoticeText } from '../notice-texts';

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
