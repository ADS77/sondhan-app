import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppText,
  Avatar,
  BloodGroupBadge,
  ErrorState,
  LoadingState,
  PrimaryButton,
  ScreenContainer,
  SecondaryButton,
  StatusBadge,
  Timeline,
  type TimelineItem,
} from '@/components/ui';
import { useBloodRequest, useCancelBloodRequest } from '@/features/blood-requests/use-blood-requests';
import { colors, spacing } from '@/theme';

/**
 * Request Details Screen
 *
 * Shows full details of a blood request with:
 * - Request header with status
 * - Timeline showing progress
 * - Request details (hospital, location, message)
 * - Responses from donors
 * - Action buttons (Edit, Cancel, Share)
 *
 * Route: /(requests)/[id]
 */
export default function RequestDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: request, isLoading, error, refetch } = useBloodRequest(id ?? '');
  const { mutate: cancelRequest, isPending: isCancelling } = useCancelBloodRequest();

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading request details..." />
      </ScreenContainer>
    );
  }

  if (error || !request) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Request not found"
          description="Could not load request details. Please try again."
          onRetry={() => void refetch()}
        />
      </ScreenContainer>
    );
  }

  const handleCancel = () => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this blood request? This action cannot be undone.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            cancelRequest(request.id, {
              onSuccess: () => {
                Alert.alert('Success', 'Request cancelled successfully');
                router.back();
              },
              onError: () => {
                Alert.alert('Error', 'Failed to cancel request. Please try again.');
              },
            });
          },
        },
      ]
    );
  };

  const handleEdit = () => {
    // TODO: Navigate to edit screen
    Alert.alert('Edit Request', 'Edit functionality coming soon');
  };

  const handleShare = () => {
    // TODO: Implement share functionality
    Alert.alert('Share Request', 'Share functionality coming soon');
  };

  const timeline: TimelineItem[] = getTimelineFromRequest(request);
  const isActive = request.status === 'active';
  const isCancelled = request.status === 'cancelled';
  const isFulfilled = request.status === 'fulfilled';

  return (
    <ScreenContainer scroll contentContainerStyle={styles.content}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <AppText variant="body" color="textSecondary">
            ← Back
          </AppText>
        </Pressable>
      </View>

      {/* Request Header Card */}
      <AppCard style={styles.headerCard}>
        <View style={styles.headerRow}>
          <BloodGroupBadge bloodGroup={request.bloodGroup} size="lg" />
          <StatusBadge
            label={getStatusLabel(request.status, request.urgency)}
            tone={getStatusTone(request.status, request.urgency)}
          />
        </View>

        <View style={styles.headerInfo}>
          <AppText variant="h1">
            {request.units} {request.units === 1 ? 'unit' : 'units'} needed
          </AppText>
          <AppText variant="body" color="textSecondary">
            {request.hospital}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary">
            📍 {request.location.city}
            {request.location.district && `, ${request.location.district}`}
          </AppText>
        </View>

        {request.requiredBy && (
          <View style={styles.urgencyBanner}>
            <AppText variant="bodySmall" style={styles.urgencyText}>
              ⏰ Required by {formatDateTime(request.requiredBy)}
            </AppText>
          </View>
        )}
      </AppCard>

      {/* Timeline */}
      <AppCard style={styles.timelineCard}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Request Timeline
        </AppText>
        <Timeline items={timeline} />
      </AppCard>

      {/* Request Details */}
      <AppCard style={styles.detailsCard}>
        <AppText variant="h2" style={styles.sectionTitle}>
          Details
        </AppText>

        <DetailRow label="Request ID" value={`#${request.id}`} />
        <DetailRow label="Blood Group" value={request.bloodGroup.replace('_', ' ')} />
        <DetailRow label="Units Required" value={String(request.units)} />
        <DetailRow label="Urgency" value={formatUrgency(request.urgency)} />
        <DetailRow label="Hospital" value={request.hospital} />
        <DetailRow
          label="Location"
          value={`${request.location.city}${request.location.district ? `, ${request.location.district}` : ''}`}
        />
        {request.location.address && (
          <DetailRow label="Address" value={request.location.address} />
        )}
        {request.requiredBy && (
          <DetailRow label="Required By" value={formatDateTime(request.requiredBy)} />
        )}
        <DetailRow label="Status" value={formatStatus(request.status)} />
        <DetailRow label="Created" value={formatDateTime(request.createdAt)} />
        {request.updatedAt && (
          <DetailRow label="Last Updated" value={formatDateTime(request.updatedAt)} />
        )}

        {request.message && (
          <View style={styles.messageSection}>
            <AppText variant="body" color="textSecondary" style={styles.messageLabel}>
              Message
            </AppText>
            <AppText variant="body">{request.message}</AppText>
          </View>
        )}
      </AppCard>

      {/* Responses Section */}
      <AppCard style={styles.responsesCard}>
        <View style={styles.responsesHeader}>
          <AppText variant="h2" style={styles.sectionTitle}>
            Responses
          </AppText>
          <AppText variant="body" color="primary" style={styles.responseCount}>
            {request.responseCount} {request.responseCount === 1 ? 'donor' : 'donors'}
          </AppText>
        </View>

        {request.responseCount === 0 ? (
          <View style={styles.emptyResponses}>
            <AppText variant="body" color="textSecondary" style={styles.emptyText}>
              No responses yet. We've notified eligible donors in your area.
            </AppText>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.responsesList}>
              {MOCK_RESPONSES.map((response) => (
                <Pressable key={response.id} style={styles.responseCard}>
                  <Avatar name={response.donorName} verified={response.verified} size="default" />
                  <AppText variant="bodySmall" numberOfLines={1} style={styles.donorName}>
                    {response.donorName}
                  </AppText>
                  <StatusBadge label={response.status} tone="success" />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        )}
      </AppCard>

      {/* Action Buttons */}
      <View style={styles.actions}>
        {isActive && (
          <>
            <SecondaryButton
              label="Edit Request"
              onPress={handleEdit}
              fullWidth
            />
            <SecondaryButton
              label="Share"
              onPress={handleShare}
              fullWidth
            />
            <SecondaryButton
              label="Cancel Request"
              onPress={handleCancel}
              loading={isCancelling}
              fullWidth
              style={styles.cancelButton}
            />
          </>
        )}
        {isFulfilled && (
          <PrimaryButton
            label="View Details"
            onPress={() => {
              Alert.alert('Success', 'This request has been fulfilled!');
            }}
            fullWidth
          />
        )}
        {isCancelled && (
          <AppText variant="bodySmall" color="textSecondary" style={styles.cancelledNote}>
            This request was cancelled and can no longer be edited.
          </AppText>
        )}
      </View>
    </ScreenContainer>
  );
}

/** Detail Row Component */
function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <AppText variant="body" color="textSecondary" style={styles.detailLabel}>
        {label}
      </AppText>
      <AppText variant="body" style={styles.detailValue}>
        {value}
      </AppText>
    </View>
  );
}

/** Format urgency */
function formatUrgency(urgency: string): string {
  switch (urgency) {
    case 'emergency':
      return 'Emergency';
    case 'within-24h':
      return 'Within 24 hours';
    case 'scheduled':
      return 'Scheduled';
    default:
      return urgency;
  }
}

/** Format status */
function formatStatus(status: string): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'fulfilled':
      return 'Fulfilled';
    case 'cancelled':
      return 'Cancelled';
    case 'expired':
      return 'Expired';
    default:
      return status;
  }
}

/** Get status label */
function getStatusLabel(status: string, urgency: string): string {
  if (urgency === 'emergency') return 'Urgent';
  return formatStatus(status);
}

/** Get status tone */
function getStatusTone(status: string, urgency: string): 'success' | 'error' | 'warning' | 'info' | 'neutral' {
  if (urgency === 'emergency') return 'error';
  switch (status) {
    case 'active':
      return 'info';
    case 'fulfilled':
      return 'success';
    case 'cancelled':
    case 'expired':
      return 'neutral';
    default:
      return 'neutral';
  }
}

/** Format date time */
function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Generate timeline from request */
function getTimelineFromRequest(request: any): TimelineItem[] {
  const timeline: TimelineItem[] = [];

  // Created
  timeline.push({
    status: 'done',
    title: 'Request Created',
    description: 'Your blood request was submitted',
    timestamp: formatDateTime(request.createdAt),
  });

  // Active / Searching
  if (request.status === 'active' || request.status === 'fulfilled' || request.status === 'cancelled') {
    timeline.push({
      status: 'done',
      title: 'Searching for Donors',
      description: `Notified eligible donors in your area`,
      timestamp: formatDateTime(request.createdAt),
    });
  }

  // Responses
  if (request.responseCount > 0) {
    timeline.push({
      status: request.status === 'active' ? 'in-progress' : 'done',
      title: `${request.responseCount} ${request.responseCount === 1 ? 'Response' : 'Responses'}`,
      description: 'Donors have shown interest in helping',
    });
  } else if (request.status === 'active') {
    timeline.push({
      status: 'in-progress',
      title: 'Waiting for Responses',
      description: 'Donors will be notified as they come online',
    });
  }

  // Fulfilled / Cancelled
  if (request.status === 'fulfilled') {
    timeline.push({
      status: 'done',
      title: 'Request Fulfilled',
      description: 'Blood donation completed successfully',
      timestamp: request.updatedAt ? formatDateTime(request.updatedAt) : undefined,
    });
  } else if (request.status === 'cancelled') {
    timeline.push({
      status: 'done',
      title: 'Request Cancelled',
      description: 'This request was cancelled',
      timestamp: request.updatedAt ? formatDateTime(request.updatedAt) : undefined,
    });
  } else if (request.status === 'expired') {
    timeline.push({
      status: 'done',
      title: 'Request Expired',
      description: 'Required time has passed',
      timestamp: request.requiredBy ? formatDateTime(request.requiredBy) : undefined,
    });
  }

  return timeline;
}

/** Mock responses data */
const MOCK_RESPONSES = [
  { id: '1', donorName: 'Ahmed Hassan', status: 'Accepted', verified: true },
  { id: '2', donorName: 'Fatima Khan', status: 'Interested', verified: false },
  { id: '3', donorName: 'Rashid Ali', status: 'Accepted', verified: true },
];

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xs,
  },
  backButton: {
    padding: spacing.xs,
    marginLeft: -spacing.xs,
  },
  headerCard: {
    gap: spacing.base,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerInfo: {
    gap: spacing.xs,
  },
  urgencyBanner: {
    backgroundColor: colors.error + '15',
    borderRadius: 8,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  urgencyText: {
    color: colors.error,
    fontWeight: '600',
    textAlign: 'center',
  },
  timelineCard: {
    gap: spacing.base,
  },
  sectionTitle: {
    marginBottom: spacing.xs,
  },
  detailsCard: {
    gap: spacing.base,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.base,
    paddingVertical: spacing.xs / 2,
  },
  detailLabel: {
    flex: 1,
  },
  detailValue: {
    flex: 1.5,
    textAlign: 'right',
    fontWeight: '600',
  },
  messageSection: {
    gap: spacing.sm,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.sm,
  },
  messageLabel: {
    fontWeight: '600',
  },
  responsesCard: {
    gap: spacing.base,
  },
  responsesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  responseCount: {
    fontWeight: '600',
  },
  emptyResponses: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  responsesList: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  responseCard: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.base,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    width: 120,
  },
  donorName: {
    textAlign: 'center',
    fontWeight: '600',
  },
  actions: {
    gap: spacing.sm,
  },
  cancelButton: {
    marginTop: spacing.sm,
  },
  cancelledNote: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
