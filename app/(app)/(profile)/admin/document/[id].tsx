import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import type { PendingDocument } from '@/features/admin/admin-api';
import { AppCard, AppText, EmptyState, LoadingState, PrimaryButton, SecondaryButton } from '@/components/ui';
import { AdminForm, ReasonInput } from '@/features/admin/admin-form';
import { formatDate, formatDocumentType } from '@/features/admin/admin-rules';
import { useDecideDocument, useOpenDocument, usePendingDocuments } from '@/features/admin/use-admin';
import { formatBloodGroup } from '@/features/profile/blood-group';

/** Lets an admin look at one file and accept or reject it. */
export default function DocumentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: documents, isLoading } = usePendingDocuments();
  const document = documents?.find((item) => item.id === id);

  if (!document) {
    return (
      <AdminForm title="Check document">
        {isLoading ? <LoadingState /> : <EmptyState title="This document is no longer waiting" />}
      </AdminForm>
    );
  }
  return <DecisionForm document={document} />;
}

function DecisionForm({ document }: { document: PendingDocument }) {
  const router = useRouter();
  const opening = useOpenDocument();
  const decision = useDecideDocument();
  const [reason, setReason] = useState('');

  const decide = (approved: boolean) =>
    decision.mutate(
      { documentId: document.id, approved, reason: approved ? undefined : reason.trim() },
      { onSuccess: () => router.back() }
    );

  const confirmApproval = () =>
    Alert.alert('Accept this document?', `The name and blood group must match those of ${document.ownerName}.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Accept', onPress: () => decide(true) },
    ]);

  return (
    <AdminForm title="Check document" error={decision.error ?? opening.error}>
      <AppCard>
        <AppText variant="h3">{document.ownerName}</AppText>
        <AppText>Blood group: {formatBloodGroup(document.ownerBloodGroup) ?? 'not entered'}</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {formatDocumentType(document.docType)} · uploaded {formatDate(document.uploadedAtEpochMs)}
        </AppText>
      </AppCard>
      <SecondaryButton
        label="Open the file"
        onPress={() => opening.mutate(document.id)}
        loading={opening.isPending}
        fullWidth
      />
      <PrimaryButton label="Accept" onPress={confirmApproval} loading={decision.isPending} fullWidth />
      <ReasonInput value={reason} onChange={setReason} />
      <SecondaryButton
        label="Reject"
        onPress={() => decide(false)}
        disabled={!reason.trim() || decision.isPending}
        fullWidth
      />
    </AdminForm>
  );
}
