import type { DocumentType, LocalFile, UserDocument } from '@/api/documents-api';

const MEGABYTE = 1024 * 1024;

/** Mirrors the limits of the backend. */
const MAX_MEGABYTES: Record<DocumentType, number> = {
  PROFILE_PHOTO: 5,
  BLOOD_REPORT: 20,
};

/** Mirrors the formats the backend accepts for reports. */
export const REPORT_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/** The backend lists the newest document first. */
export function getLatest(documents: UserDocument[] | undefined, docType: DocumentType): UserDocument | undefined {
  return documents?.find((document) => document.docType === docType);
}

/** The backend stops trusting an approved report when the blood group on the profile changes. */
export function isOutdatedReport(report: UserDocument | undefined, isVerified: boolean | null | undefined): boolean {
  return report?.verificationStatus === 'APPROVED' && !isVerified;
}

/** A report that waits for its check or still counts needs no second one. */
export function canUploadReport(report: UserDocument | undefined, isOutdated: boolean): boolean {
  return !report || report.verificationStatus === 'REJECTED' || isOutdated;
}

/** Tells people before a long upload that the server would refuse the file. */
export function getFileError(docType: DocumentType, file: LocalFile): string | undefined {
  const limit = MAX_MEGABYTES[docType];
  return file.sizeBytes !== undefined && file.sizeBytes > limit * MEGABYTE
    ? `This file is too large. The limit is ${limit} MB.`
    : undefined;
}
