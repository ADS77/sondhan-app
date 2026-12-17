import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import type { UserReport } from '@/features/admin/admin-api';
import {
  AppCard,
  AppInput,
  AppText,
  EmptyState,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
} from '@/components/ui';
import { AdminForm } from '@/features/admin/admin-form';
import { formatDate, MAX_REASON_LENGTH } from '@/features/admin/admin-rules';
import { useDecideReport, useReports } from '@/features/admin/use-admin';
import { getReportReasonLabel } from '@/features/safety/safety-rules';
import { spacing } from '@/theme';

/** Lets an admin close one report. */
export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: reports, isLoading } = useReports();
  const report = reports?.find((item) => item.id === id);

  if (!report) {
    return (
      <AdminForm title="Report">
        {isLoading ? <LoadingState /> : <EmptyState title="This report is no longer open" />}
      </AdminForm>
    );
  }
  return <DecisionForm report={report} />;
}

function DecisionForm({ report }: { report: UserReport }) {
  const router = useRouter();
  const decision = useDecideReport();
  const [note, setNote] = useState('');

  const decide = (justified: boolean) =>
    decision.mutate({ report, justified, note: note.trim() || undefined }, { onSuccess: () => router.back() });

  return (
    <AdminForm title="Report" error={decision.error}>
      <AppCard style={styles.card}>
        <AppText variant="h3">{report.reportedName ?? 'Nobody in particular'}</AppText>
        <AppText>{getReportReasonLabel(report.reason)}</AppText>
        {report.description && <AppText>{report.description}</AppText>}
        <AppText variant="bodySmall" color="textSecondary">
          Reported by {report.reporterName} on {formatDate(report.createdAtEpochMs)}
          {report.source === 'CHAT' ? ' from their chat' : ''}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary">
          Other reports about this person: {report.otherReports}
        </AppText>
      </AppCard>
      {report.reportedUserId && (
        <SecondaryButton
          label="Open account"
          onPress={() => router.push(`/(profile)/admin/account/${report.reportedUserId}` as any)}
          fullWidth
        />
      )}
      <AppInput
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        maxLength={MAX_REASON_LENGTH}
        helperText="Only for admins. Neither person is told about the decision."
        returnKeyType="done"
      />
      <PrimaryButton
        label="The report is right"
        onPress={() => decide(true)}
        loading={decision.isPending}
        fullWidth
      />
      <SecondaryButton
        label="Nothing wrong"
        onPress={() => decide(false)}
        disabled={decision.isPending}
        fullWidth
      />
      <AppText variant="bodySmall" color="textSecondary">
        Both answers close the report and are kept. Neither suspends anyone; that is done on the account screen.
      </AppText>
    </AdminForm>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
});
