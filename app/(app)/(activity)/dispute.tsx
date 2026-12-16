import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { getRequestPlace } from '@/features/requests/request-details';
import { toApiError } from '@/api/errors';
import { AppText, ErrorState, FormError, LoadingState } from '@/components/ui';
import {
  buildDisputeReason,
  canReviewDonation,
  getAcceptedDonorName,
  MAX_DONATION_TEXT_LENGTH,
} from '@/features/donations/donation-rules';
import { useDisputeDonation } from '@/features/donations/use-donations';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 27 Dispute Screen
 * Design reference: Dispute.dc.html
 *
 * Lets the requester report a problem with a completion the donor submitted.
 */

const REASON_OPTIONS = [
  'Donor never arrived',
  "Hospital didn't accept the donation",
  'Fewer units than stated',
  'Something else',
] as const;

type DisputeReasonOption = (typeof REASON_OPTIONS)[number];

/** Room left for details once the longest reason is prefixed. */
const MAX_DETAILS_LENGTH =
  MAX_DONATION_TEXT_LENGTH - Math.max(...REASON_OPTIONS.map((reason) => reason.length)) - 2;

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function DisputeScreen() {
  const router = useRouter();
  const { requestId } = useLocalSearchParams<{ requestId?: string }>();
  const userId = useSessionStore((s) => s.profile?.id);
  const { data: request, isLoading, isError, refetch } = useBloodRequestDetail(requestId);
  const disputeMutation = useDisputeDonation();

  const [selectedReason, setSelectedReason] = useState<DisputeReasonOption | null>(null);
  const [details, setDetails] = useState('');

  const isDisputed = disputeMutation.isSuccess || request?.status === 'DISPUTED';

  const handleSubmit = () => {
    if (!requestId || !selectedReason) return;
    disputeMutation.mutate({
      requestId,
      body: { reason: buildDisputeReason(selectedReason, details) },
    });
  };

  if (isLoading) {
    return (
      <DisputeLayout>
        <LoadingState message="Loading donation…" />
      </DisputeLayout>
    );
  }

  if (isError) {
    return (
      <DisputeLayout>
        <ErrorState title="Could not load this donation" onRetry={() => void refetch()} />
      </DisputeLayout>
    );
  }

  if (!request || (!isDisputed && !canReviewDonation(request, userId))) {
    return (
      <DisputeLayout>
        <ErrorState
          title="Nothing to report"
          description="You can report a problem after the donor marks the donation as completed, and before you confirm it."
          onRetry={() => router.back()}
          retryLabel="Go back"
        />
      </DisputeLayout>
    );
  }

  const donorName = getAcceptedDonorName(request);

  return (
    <DisputeLayout>
      {/* Donor info card */}
      <View style={styles.donorCard}>
        <View style={styles.avatar}>
          <AppText style={styles.avatarText}>{getInitials(donorName)}</AppText>
        </View>
        <View style={styles.donorInfo}>
          <AppText style={styles.donorName}>{donorName}</AppText>
          <AppText style={styles.donorDetails}>{getRequestPlace(request)}</AppText>
        </View>
      </View>

      {isDisputed ? (
        <DisputeStatus
          completionRequestedAt={request.timeline.completionRequestedAt}
          reason={request.timeline.disputeReason ?? selectedReason}
          onBack={() => router.replace(`/(requests)/${request.id}` as any)}
        />
      ) : (
        <>
          {/* Reason selection */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>
              What went wrong? <AppText style={styles.required}>*</AppText>
            </AppText>
            <View style={styles.reasonList}>
              {REASON_OPTIONS.map((reason) => (
                <Pressable
                  key={reason}
                  style={styles.reasonItem}
                  onPress={() => setSelectedReason(reason)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selectedReason === reason }}
                >
                  <View style={[styles.radioButton, selectedReason === reason && styles.radioButtonSelected]}>
                    {selectedReason === reason && <View style={styles.radioButtonInner} />}
                  </View>
                  <AppText style={styles.reasonText}>{reason}</AppText>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Details textarea */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>
              Details <AppText style={styles.optional}>(optional)</AppText>
            </AppText>
            <TextInput
              style={styles.textarea}
              value={details}
              onChangeText={setDetails}
              multiline
              numberOfLines={3}
              maxLength={MAX_DETAILS_LENGTH}
              accessibilityLabel="Details"
              placeholder="Provide more details…"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Info note */}
          <View style={styles.infoNote}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64748B"
              strokeWidth={1.8}
              style={styles.infoNoteIcon}
            >
              <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
            </Svg>
            <AppText style={styles.infoNoteText}>
              The donation will be marked <AppText style={styles.emphasis}>disputed</AppText> and won&apos;t count as
              verified. {donorName} will be notified. Be kind — misunderstandings are common.
            </AppText>
          </View>

          {disputeMutation.error && <FormError message={toApiError(disputeMutation.error).message} />}

          {/* Submit button */}
          <Pressable
            style={[styles.submitButton, (!selectedReason || disputeMutation.isPending) && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={!selectedReason || disputeMutation.isPending}
            accessibilityRole="button"
            accessibilityState={{ disabled: !selectedReason || disputeMutation.isPending }}
          >
            {disputeMutation.isPending ? (
              <ActivityIndicator size="small" color={colors.surface} />
            ) : (
              <AppText style={styles.submitButtonText}>Submit report</AppText>
            )}
          </Pressable>
        </>
      )}
    </DisputeLayout>
  );
}

function DisputeLayout({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Report a problem</AppText>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>{children}</View>
      </ScrollView>
    </View>
  );
}

type DisputeStatusProps = {
  completionRequestedAt?: string | null;
  reason?: string | null;
  onBack: () => void;
};

function DisputeStatus({ completionRequestedAt, reason, onBack }: DisputeStatusProps) {
  return (
    <>
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <AppText style={styles.statusTitle}>Completion status</AppText>
          <View style={styles.disputedBadge}>
            <AppText style={styles.disputedBadgeText}>Disputed</AppText>
          </View>
        </View>

        <View style={styles.timeline}>
          <View style={styles.timelineItem}>
            <View style={[styles.timelineDot, styles.timelineDotCompleted]}>
              <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                <Path d="M5 12l5 5L20 7" />
              </Svg>
            </View>
            <View style={styles.timelineContent}>
              <AppText style={styles.timelineTitle}>Submitted by donor</AppText>
              {completionRequestedAt && (
                <AppText style={styles.timelineSubtitle}>{new Date(completionRequestedAt).toLocaleString()}</AppText>
              )}
            </View>
          </View>

          <View style={styles.timelineItem}>
            <View style={[styles.timelineDot, styles.timelineDotWarning]} />
            <View style={styles.timelineContent}>
              <AppText style={styles.timelineTitle}>Disputed by you</AppText>
              {reason && <AppText style={styles.timelineSubtitle}>{reason}</AppText>}
            </View>
          </View>

          <View style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <AppText style={styles.timelineTitle}>Under review</AppText>
            </View>
          </View>
        </View>
      </View>

      <Pressable style={styles.backToRequestButton} onPress={onBack} accessibilityRole="button">
        <AppText style={styles.backToRequestButtonText}>Back to request</AppText>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  headerSpacer: {
    width: 44,
  },
  infoNoteIcon: {
    marginTop: 2,
  },
  emphasis: {
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 28,
    gap: 16,
  },
  donorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: colors.surface,
  },
  donorInfo: {
    flex: 1,
    gap: 2,
  },
  donorName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  donorDetails: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  required: {
    color: colors.primary,
  },
  optional: {
    color: colors.textSecondary,
  },
  reasonList: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.navy,
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.navy,
  },
  reasonText: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
  },
  textarea: {
    minHeight: 80,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 15,
    color: colors.navy,
    textAlignVertical: 'top',
  },
  infoNote: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#64748B',
  },
  submitButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  statusCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  disputedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FEF3E6',
  },
  disputedBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#D97706',
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  timelineDotCompleted: {
    borderColor: '#2E9D65',
    backgroundColor: '#2E9D65',
  },
  timelineDotWarning: {
    borderColor: '#F59E0B',
    backgroundColor: '#F59E0B',
  },
  timelineContent: {
    flex: 1,
    gap: 2,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  timelineSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  backToRequestButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToRequestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
});
