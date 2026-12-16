import type { UserDocument } from '@/api/documents-api';

import { canUploadReport, getFileError, getLatest, isOutdatedReport } from '../document-rules';

const document = (id: string, docType: string): UserDocument => ({
  id,
  docType,
  createdAtEpochMs: 0,
  verificationStatus: 'UNVERIFIED',
});

describe('getLatest', () => {
  it('takes the newest document of the type', () => {
    const documents = [document('photo', 'PROFILE_PHOTO'), document('new', 'BLOOD_REPORT'), document('old', 'BLOOD_REPORT')];

    expect(getLatest(documents, 'BLOOD_REPORT')?.id).toBe('new');
    expect(getLatest([], 'BLOOD_REPORT')).toBeUndefined();
    expect(getLatest(undefined, 'BLOOD_REPORT')).toBeUndefined();
  });
});

describe('blood report', () => {
  const report = (verificationStatus: UserDocument['verificationStatus']) => ({
    ...document('report', 'BLOOD_REPORT'),
    verificationStatus,
  });

  it('is outdated only when it was approved and no longer counts', () => {
    expect(isOutdatedReport(report('APPROVED'), false)).toBe(true);
    expect(isOutdatedReport(report('APPROVED'), true)).toBe(false);
    expect(isOutdatedReport(report('UNVERIFIED'), false)).toBe(false);
    expect(isOutdatedReport(undefined, false)).toBe(false);
  });

  it('can be uploaded when there is none that waits or counts', () => {
    expect(canUploadReport(undefined, false)).toBe(true);
    expect(canUploadReport(report('REJECTED'), false)).toBe(true);
    expect(canUploadReport(report('APPROVED'), true)).toBe(true);
    expect(canUploadReport(report('APPROVED'), false)).toBe(false);
    expect(canUploadReport(report('UNVERIFIED'), false)).toBe(false);
  });
});

describe('getFileError', () => {
  const file = (megabytes?: number) => ({
    uri: 'file:///a',
    name: 'a',
    type: 'image/jpeg',
    sizeBytes: megabytes === undefined ? undefined : megabytes * 1024 * 1024,
  });

  it('refuses files above the limit of their type', () => {
    expect(getFileError('PROFILE_PHOTO', file(6))).toContain('5 MB');
    expect(getFileError('BLOOD_REPORT', file(6))).toBeUndefined();
  });

  it('leaves the decision to the server when the size is unknown', () => {
    expect(getFileError('PROFILE_PHOTO', file())).toBeUndefined();
  });
});
