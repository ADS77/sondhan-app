import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import { AdminList } from '@/features/admin/admin-list';
import { formatDate } from '@/features/admin/admin-rules';
import { useReports } from '@/features/admin/use-admin';
import { getReportReasonLabel } from '@/features/safety/safety-rules';

/** Reports nobody has decided about, longest waiting first. */
export default function ReportsScreen() {
  const router = useRouter();
  const reports = useReports();

  return (
    <AdminList
      title="Reported people"
      emptyTitle="No open reports"
      query={reports}
      getKey={(report) => report.id}
      renderItem={(report) => (
        <Pressable
          onPress={() => router.push(`/(profile)/admin/report/${report.id}` as any)}
          accessibilityRole="button"
        >
          <AppCard>
            <AppText variant="h3">{report.reportedName ?? 'Nobody in particular'}</AppText>
            <AppText>{getReportReasonLabel(report.reason)}</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {formatDate(report.createdAtEpochMs)}
              {report.otherReports > 0 ? ` · ${report.otherReports} more about this person` : ''}
            </AppText>
          </AppCard>
        </Pressable>
      )}
    />
  );
}
