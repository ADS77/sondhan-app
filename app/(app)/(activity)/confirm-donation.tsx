import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { getRequestPlace } from '@/features/requests/request-details';
import { toApiError } from '@/api/errors';
import { AppText, ErrorState, FormError } from '@/components/ui';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import { canReviewDonation, getAcceptedDonorName } from '@/features/donations/donation-rules';
import { useApproveDonation } from '@/features/donations/use-donations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 25 Confirm Donation Screen
 * Design reference: ConfirmDonation.dc.html
 *
 * Requester screen to verify/confirm donor's submitted donation completion.
 */

/** Get initials from name */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export default function ConfirmDonationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { requestId } = useLocalSearchParams<{ requestId?: string }>();
  const userId = useSessionStore((s) => s.profile?.id);

  const [selectedThankYou, setSelectedThankYou] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(0);

  const { data: request, isLoading, isError, refetch } = useBloodRequestDetail(requestId);
  const approveMutation = useApproveDonation();
  const confirmed = approveMutation.isSuccess || request?.status === 'FULFILLED';
  // Approving moves a multi-donor request on to its next donor, so keep showing the approved one
  const approved = approveMutation.data;
  const donorName = getAcceptedDonorName(request, approved?.donorId);
  const donatedAt = approved?.donatedAtEpochMs ?? request?.timeline.donatedAt;
  const thankYouOptions = ['Thank you for helping.', `You're a hero, ${donorName}.`];

  const handleConfirm = () => {
    if (!requestId) return;
    approveMutation.mutate({
      requestId,
      body: {
        rating: rating > 0 ? rating : undefined,
        review: selectedThankYou ?? undefined,
      },
    });
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ErrorState title="Could not load this donation" onRetry={() => void refetch()} />
      </View>
    );
  }

  if (!request || (!confirmed && !canReviewDonation(request, userId))) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ErrorState
          title="Nothing to confirm"
          description="You can confirm a donation after the donor marks it as completed."
          onRetry={() => router.back()}
          retryLabel="Go back"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Confirm donation</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Info note */}
          <View style={styles.infoNote}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.textSecondary}
              strokeWidth={1.8}
              style={{ marginTop: 2 }}
            >
              <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
            </Svg>
            <AppText style={styles.infoNoteText}>
              Your donor has marked the donation as completed. Please confirm whether the donation was completed.
            </AppText>
          </View>

          {/* Donor card */}
          <View style={styles.donorCard}>
            <View style={styles.donorHeader}>
              <View style={styles.avatar}>
                <AppText style={styles.avatarText}>{getInitials(donorName)}</AppText>
              </View>
              <View style={styles.donorInfo}>
                <AppText style={styles.donorName}>{donorName}</AppText>
                <AppText style={styles.donorDetails}>
                  Donor · {formatBloodGroup(request.bloodGroup)}
                </AppText>
              </View>
              <View style={confirmed ? styles.verifiedBadge : styles.awaitingBadge}>
                <AppText style={confirmed ? styles.verifiedBadgeText : styles.awaitingBadgeText}>
                  {confirmed ? 'Verified' : 'Awaiting you'}
                </AppText>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.twoColumnGrid}>
              <View style={styles.detailItem}>
                <AppText style={styles.detailLabel}>Donation date</AppText>
                <AppText style={styles.detailValue}>
                  {donatedAt ? new Date(donatedAt).toLocaleDateString() : 'Unknown'}
                </AppText>
              </View>
              <View style={styles.detailItem}>
                <AppText style={styles.detailLabel}>Request</AppText>
                <AppText style={styles.detailValue}>{request.id.slice(0, 12)}</AppText>
              </View>
            </View>

            <View style={styles.detailItem}>
              <AppText style={styles.detailLabel}>Hospital</AppText>
              <AppText style={styles.detailValue}>
                {getRequestPlace(request)}
              </AppText>
            </View>

            {request.message && (
              <View style={styles.detailItem}>
                <AppText style={styles.detailLabel}>Your request message</AppText>
                <AppText style={styles.noteText}>&quot;{request.message}&quot;</AppText>
              </View>
            )}
          </View>

          {/* Timeline card */}
          <View style={styles.timelineCard}>
            <AppText style={styles.timelineCardTitle}>Completion timeline</AppText>
            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.timelineDotCompleted]}>
                  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>Submitted by donor</AppText>
                  {request.timeline.completionRequestedAt && (
                    <AppText style={styles.timelineSubtitle}>
                      {new Date(request.timeline.completionRequestedAt).toLocaleString()}
                    </AppText>
                  )}
                </View>
              </View>

              <View style={[styles.timelineItem, confirmed && styles.timelineItemCompleted]}>
                <View style={[styles.timelineDot, confirmed && styles.timelineDotCompleted]}>
                  {confirmed && (
                    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                      <Path d="M5 12l5 5L20 7" />
                    </Svg>
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>
                    {confirmed ? 'Confirmed by you' : 'Awaiting your confirmation'}
                  </AppText>
                </View>
              </View>

              <View style={[styles.timelineItem, confirmed && styles.timelineItemCompleted]}>
                <View style={[styles.timelineDot, confirmed && styles.timelineDotCompleted]}>
                  {confirmed && (
                    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                      <Path d="M5 12l5 5L20 7" />
                    </Svg>
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={[styles.timelineTitle, !confirmed && styles.timelineTitleInactive]}>
                    Verified
                  </AppText>
                  <AppText style={styles.timelineSubtitle}>Counts toward {donorName}&apos;s verified donations</AppText>
                </View>
              </View>
            </View>
          </View>

          {/* Pending state */}
          {!confirmed && (
            <>
              {/* Star rating */}
              <View style={styles.ratingSection}>
                <AppText style={styles.ratingSectionTitle}>
                  Rate your experience <AppText style={styles.optional}>(optional)</AppText>
                </AppText>
                <View
                  style={styles.starsRow}
                  accessible={true}
                  accessibilityRole="adjustable"
                  accessibilityLabel={`Rating: ${rating > 0 ? `${rating} of 5 stars` : 'No rating selected'}`}
                  accessibilityHint="Swipe up or down to change rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Pressable
                      key={star}
                      onPress={() => setRating(star)}
                      style={styles.starButton}
                      accessibilityRole="button"
                      accessibilityLabel={`${star} star${star > 1 ? 's' : ''}`}
                      accessibilityState={{ selected: star === rating }}
                    >
                      <Svg
                        width={32}
                        height={32}
                        viewBox="0 0 24 24"
                        fill={star <= rating ? '#F59E0B' : 'none'}
                        stroke={star <= rating ? '#F59E0B' : '#CBD5E1'}
                        strokeWidth={1.5}
                      >
                        <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </Svg>
                    </Pressable>
                  ))}
                </View>
                {rating > 0 && (
                  <AppText style={styles.ratingHint}>
                    {rating === 5 ? 'Excellent!' : rating === 4 ? 'Great experience' : rating === 3 ? 'Good' : rating === 2 ? 'Could be better' : 'Poor experience'}
                  </AppText>
                )}
              </View>

              <View style={styles.thanksPills} accessibilityRole="radiogroup">
                {thankYouOptions.map((message) => (
                  <Pressable
                    key={message}
                    style={[styles.thanksPill, selectedThankYou === message && styles.thanksPillSelected]}
                    onPress={() => setSelectedThankYou(selectedThankYou === message ? null : message)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selectedThankYou === message }}
                  >
                    <AppText style={styles.thanksPillText}>{message}</AppText>
                  </Pressable>
                ))}
              </View>

              <AppText style={styles.disclaimerText}>
                Confirming means the donation happened as described. It doesn&apos;t certify the blood was medically
                used — that&apos;s the hospital&apos;s record.
              </AppText>

              <View style={{ flex: 1 }} />

              {approveMutation.error && <FormError message={toApiError(approveMutation.error).message} />}

              <View style={styles.actions}>
                <Pressable
                  style={[styles.confirmButton, approveMutation.isPending && styles.buttonDisabled]}
                  onPress={handleConfirm}
                  disabled={approveMutation.isPending}
                  accessibilityRole="button"
                >
                  {approveMutation.isPending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4}>
                        <Path d="M5 12l5 5L20 7" />
                      </Svg>
                      <AppText style={styles.confirmButtonText}>Confirm donation</AppText>
                    </>
                  )}
                </Pressable>
                <Pressable
                  style={styles.reportButton}
                  onPress={() => router.push({ pathname: '/(activity)/dispute', params: { requestId } } as any)}
                  disabled={approveMutation.isPending}
                  accessibilityRole="button"
                >
                  <AppText style={styles.reportButtonText}>Report a problem</AppText>
                </Pressable>
              </View>
            </>
          )}

          {/* Confirmed state */}
          {confirmed && (
            <>
              <View style={styles.successCard}>
                <AppText style={styles.successTitle}>Donation verified</AppText>
                <AppText style={styles.successText}>
                  {donorName}&apos;s history, your request and community impact have been updated.
                </AppText>
              </View>

              <Pressable
                style={styles.viewRequestButton}
                onPress={() => router.push(`/(requests)/${requestId}` as any)}
                accessibilityRole="button"
              >
                <AppText style={styles.viewRequestButtonText}>View request</AppText>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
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
  donorCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  donorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.surface,
  },
  donorInfo: {
    flex: 1,
    gap: 2,
  },
  donorName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  donorDetails: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  awaitingBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FEF3E6',
  },
  awaitingBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#D97706',
  },
  verifiedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#E6F5ED',
  },
  verifiedBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#2E9D65',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  detailItem: {
    flex: 1,
    gap: 2,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
    marginTop: 2,
  },
  noteText: {
    fontSize: 13,
    color: '#1F2937',
    marginTop: 2,
  },
  attachmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    gap: 10,
  },
  attachmentIcon: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentText: {
    flex: 1,
    fontSize: 13,
    color: '#1F2937',
  },
  attachmentLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  timelineCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 16,
  },
  timelineCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
  },
  timelineItemCompleted: {
    // Styling for completed items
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
  timelineContent: {
    flex: 1,
    gap: 2,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  timelineTitleInactive: {
    color: '#64748B',
  },
  timelineSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  ratingSection: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
    alignItems: 'center',
  },
  ratingSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
    textAlign: 'center',
  },
  optional: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  ratingHint: {
    fontSize: 13,
    color: '#F59E0B',
    fontWeight: '500',
  },
  disclaimerText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  actions: {
    gap: 10,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#2E9D65',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  reportButton: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B01E2E',
  },
  successCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F3FAF6',
    borderWidth: 1,
    borderColor: '#BFE3CF',
    gap: 10,
  },
  successTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#155C39',
  },
  successText: {
    fontSize: 13,
    color: '#1F2937',
  },
  thanksPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  thanksPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thanksPillSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFF1F2',
  },
  thanksPillText: {
    fontSize: 14,
    color: colors.navy,
  },
  viewRequestButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewRequestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
});
