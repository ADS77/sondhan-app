import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { UserDocument } from '@/api/documents-api';
import { toApiError } from '@/api/errors';
import {
  AppCard,
  AppHeader,
  AppText,
  ErrorState,
  FormError,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
  type StatusBadgeTone,
} from '@/components/ui';
import { canUploadReport } from '@/features/documents/document-rules';
import { pickReportFile, pickReportPhoto } from '@/features/documents/pick-file';
import { useBloodReport, usePickAndUpload } from '@/features/documents/use-documents';
import { colors, spacing } from '@/theme';

const STATUS: Record<UserDocument['verificationStatus'], { label: string; tone: StatusBadgeTone; text: string }> = {
  UNVERIFIED: {
    label: 'Waiting for the check',
    tone: 'info',
    text: 'An admin will look at your report. You get a notification when it is done.',
  },
  APPROVED: { label: 'Approved', tone: 'success', text: 'People who need blood see that your report was checked.' },
  REJECTED: { label: 'Not accepted', tone: 'error', text: 'Please upload another report.' },
};

/** Lets a donor upload a blood report and see whether it was accepted. */
export default function BloodReportScreen() {
  const insets = useSafeAreaInsets();
  const { data, isLoading, refetch } = useBloodReport();
  const upload = usePickAndUpload('BLOOD_REPORT');

  if (!data) {
    return (
      <View style={styles.container}>
        <AppHeader title="Blood report" />
        {isLoading ? (
          <LoadingState />
        ) : (
          <ErrorState title="Could not load your report" onRetry={() => void refetch()} />
        )}
      </View>
    );
  }

  const { report, isOutdated } = data;

  return (
    <View style={styles.container}>
      <AppHeader title="Blood report" />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xxl }]}>
        <AppText color="textSecondary">
          A report that shows your name and blood group helps people trust your profile. Only you and the admins who
          check it can open it.
        </AppText>

        {report && <ReportStatus report={report} isOutdated={isOutdated} />}

        {upload.error && <FormError message={toApiError(upload.error).message} />}

        {canUploadReport(report, isOutdated) && (
          <>
            <PrimaryButton
              label="Choose a photo"
              onPress={() => upload.mutate(pickReportPhoto)}
              loading={upload.isPending}
              fullWidth
            />
            <SecondaryButton
              label="Choose a file"
              onPress={() => upload.mutate(pickReportFile)}
              disabled={upload.isPending}
              fullWidth
            />
            <AppText variant="bodySmall" color="textSecondary" align="center">
              PDF, JPG or PNG, up to 20 MB
            </AppText>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function ReportStatus({ report, isOutdated }: { report: UserDocument; isOutdated: boolean }) {
  const status = STATUS[report.verificationStatus];

  return (
    <AppCard style={styles.status}>
      <StatusBadge
        label={isOutdated ? 'No longer valid' : status.label}
        tone={isOutdated ? 'warning' : status.tone}
      />
      {report.originalFilename && <AppText variant="h3">{report.originalFilename}</AppText>}
      {report.rejectionReason && <AppText>Reason: {report.rejectionReason}</AppText>}
      <AppText variant="bodySmall" color="textSecondary">
        {isOutdated ? 'You changed your blood group. Please upload a report that shows the new one.' : status.text}
      </AppText>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    padding: spacing.lg,
    gap: spacing.base,
  },
  status: {
    gap: spacing.sm,
  },
});
