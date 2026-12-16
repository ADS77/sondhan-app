import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import { AdminList } from '@/features/admin/admin-list';
import { formatDate, formatDocumentType } from '@/features/admin/admin-rules';
import { usePendingDocuments } from '@/features/admin/use-admin';

/** Files that wait for a decision, oldest first. */
export default function DocumentsScreen() {
  const router = useRouter();
  const documents = usePendingDocuments();

  return (
    <AdminList
      title="Check documents"
      emptyTitle="Nothing to check"
      query={documents}
      getKey={(document) => document.id}
      renderItem={(document) => (
        <Pressable
          onPress={() => router.push(`/(profile)/admin/document/${document.id}` as any)}
          accessibilityRole="button"
        >
          <AppCard>
            <AppText variant="h3">{document.ownerName}</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {formatDocumentType(document.docType)} · uploaded {formatDate(document.uploadedAtEpochMs)}
            </AppText>
          </AppCard>
        </Pressable>
      )}
    />
  );
}
