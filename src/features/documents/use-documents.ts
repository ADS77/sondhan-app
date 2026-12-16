import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getDocumentUrl, getMyDocuments, uploadDocument, type DocumentType, type LocalFile } from '@/api/documents-api';
import { ApiError } from '@/api/errors';
import { fetchCurrentUser } from '@/api/user-api';
import { useSessionStore } from '@/stores/session-store';

import { getFileError, getLatest, isOutdatedReport } from './document-rules';

const documentKeys = {
  all: ['documents'] as const,
  mine: () => [...documentKeys.all, 'mine'] as const,
  bloodReport: () => [...documentKeys.all, 'bloodReport'] as const,
  url: (documentId: string | undefined) => [...documentKeys.all, 'url', documentId] as const,
};

export function useMyDocuments() {
  return useQuery({
    queryKey: documentKeys.mine(),
    queryFn: getMyDocuments,
  });
}

/** The latest blood report together with a fresh profile, because both change when an admin checks it. */
export function useBloodReport() {
  return useQuery({
    queryKey: documentKeys.bloodReport(),
    queryFn: async () => {
      const report = getLatest(await getMyDocuments(), 'BLOOD_REPORT');
      const profile = await fetchCurrentUser();
      useSessionStore.setState({ profile });
      return { report, isOutdated: isOutdatedReport(report, profile.documentVerified) };
    },
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });
}

/** Lets the user choose a file and uploads it. Resolves to null when they choose none. */
export function usePickAndUpload(docType: DocumentType) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pick: () => Promise<LocalFile | null>) => {
      const file = await pick();
      if (!file) return null;
      const fileError = getFileError(docType, file);
      if (fileError) throw new ApiError(fileError);
      return uploadDocument(docType, file);
    },
    onSuccess: (uploaded) =>
      uploaded ? queryClient.invalidateQueries({ queryKey: documentKeys.all }) : undefined,
  });
}

/** The user's own profile photo. Each link only works for a few minutes, so it is not kept for long. */
export function useMyPhotoUrl() {
  const { data: documents } = useMyDocuments();
  const photoId = getLatest(documents, 'PROFILE_PHOTO')?.id;

  return useQuery({
    queryKey: documentKeys.url(photoId),
    queryFn: () => getDocumentUrl(photoId!),
    enabled: !!photoId,
  });
}
