import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { formatRequestTime, getRequestPlace } from '@/features/requests/request-details';
import { toApiError } from '@/api/errors';
import type { AcceptanceView } from '@/api/requests-api';
import { AppText, FormError } from '@/components/ui';
import { useBloodRequestDetail, useCancelBloodRequest, useWithdrawAcceptance, type WithdrawalReason } from '@/features/requests/use-blood-requests';
import { getInvitationDisplayStatus } from '@/features/invitations/invitation-rules';
import { useRequestInvitations, useRenotifyDonors, type Invitation } from '@/features/invitations/use-invitations';
import { chatHref, getDonorsWithoutInvitation, markWithdrawnDonors } from '@/features/chat/request-chats';
import { canCancelRequest, isRequestClosed } from '@/features/requests/request-rules';
import { canMarkComplete, canReviewDonation } from '@/features/donations/donation-rules';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 16 Request Details Screen
 * Design reference: RequestDetails.dc.html
 *
 * Shows comprehensive request details with donor responses and timeline.
 * Now wired to real API data.
 */

/** Map invitation status to display info */
function getInvitationStatusDisplay(status: Invitation['status']): { label: string; type: string } {
  switch (status) {
    case 'ACCEPTED': return { label: 'Accepted', type: 'accepted' };
    case 'DECLINED': return { label: 'Declined', type: 'declined' };
    case 'QUESTION': return { label: 'Question', type: 'question' };
    case 'PENDING': return { label: 'Pending', type: 'pending' };
    case 'SENT': return { label: 'Pending', type: 'pending' };
    case 'SEEN': return { label: 'Seen', type: 'pending' };
    case 'WITHDRAWN': return { label: 'Withdrawn', type: 'declined' };
    case 'EXPIRED': return { label: 'Expired', type: 'declined' };
    default: return { label: 'Pending', type: 'pending' };
  }
}

/** Get initials from name */
function getInitials(name: string): string {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/** Format timestamp for display */
function formatTime(timestamp: string | null | undefined): string | undefined {
  if (!timestamp) return undefined;
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Timeline item component */
function TimelineItem({
  completed,
  warning,
  title,
  subtitle,
  isLast,
}: {
  completed: boolean;
  warning?: boolean;
  title: string;
  subtitle?: string;
  isLast?: boolean;
}) {
  return (
    <View style={[timelineStyles.item, isLast && timelineStyles.itemLast]}>
      <View
        style={[
          timelineStyles.dot,
          completed && !warning && timelineStyles.dotCompleted,
          warning && timelineStyles.dotWarning,
        ]}
      >
        {completed && !warning && (
          <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
            <Path d="M5 12l5 5L20 7" />
          </Svg>
        )}
        {warning && (
          <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
            <Path d="M12 9v4M12 17h.01" />
          </Svg>
        )}
      </View>
      <View style={timelineStyles.content}>
        <AppText style={[timelineStyles.title, !completed && !warning && timelineStyles.titleInactive]}>
          {title}
        </AppText>
        {subtitle && <AppText style={timelineStyles.subtitle}>{subtitle}</AppText>}
      </View>
    </View>
  );
}

const timelineStyles = StyleSheet.create({
  item: { flexDirection: 'row', gap: 12, paddingBottom: 16, position: 'relative' },
  itemLast: { paddingBottom: 0 },
  dot: {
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
  dotCompleted: { borderColor: '#2E9D65', backgroundColor: '#2E9D65' },
  dotWarning: { borderColor: '#D97706', backgroundColor: '#D97706' },
  content: { flex: 1, gap: 2 },
  title: { fontSize: 14, fontWeight: '600', color: colors.navy },
  titleInactive: { color: '#64748B' },
  subtitle: { fontSize: 12, color: colors.textSecondary },
});

/** A donor who accepted without an invitation; opens their chat */
function DirectDonorItem({ acceptance, onPress }: { acceptance: AcceptanceView; onPress: () => void }) {
  const name = acceptance.donorName || `Donor #${acceptance.donorId.slice(-4)}`;
  return (
    <Pressable
      style={styles.donorItem}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open chat with ${name}`}
    >
      <View style={styles.avatar}>
        <AppText style={styles.avatarText}>{getInitials(name)}</AppText>
      </View>
      <View style={styles.donorContent}>
        <AppText style={styles.donorName}>{name}</AppText>
        <AppText style={styles.donorDetails}>
          {acceptance.status === 'DONATED' ? 'Donated' : 'Accepted'}
        </AppText>
      </View>
      <View style={styles.chatButton}>
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
          <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
        </Svg>
      </View>
    </Pressable>
  );
}

/** Withdrawal reason options for donors */
const WITHDRAWAL_REASONS: { value: WithdrawalReason; label: string }[] = [
  { value: 'HEALTH_ISSUE', label: 'Health issue' },
  { value: 'SCHEDULE_CONFLICT', label: 'Schedule conflict' },
  { value: 'EMERGENCY', label: 'Emergency' },
  { value: 'TOO_FAR', label: 'Too far' },
  { value: 'OTHER', label: 'Other reason' },
];

const TOAST_DURATION_MS = 2600;

type ToastState = { message: string; isError: boolean };

export default function RequestDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useSessionStore((s) => s.profile);
  const userId = profile?.id;

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawReason, setWithdrawReason] = useState<WithdrawalReason>('SCHEDULE_CONFLICT');
  const [toast, setToast] = useState<ToastState | null>(null);

  // API hooks
  const { data: request, isLoading, isError, refetch } = useBloodRequestDetail(id);
  const isRequester = !!userId && request?.requester.id === userId;
  // Only the requester may list a request's invitations
  const { data: invitations, isLoading: invitationsLoading } = useRequestInvitations(isRequester ? id : undefined);
  const cancelMutation = useCancelBloodRequest();
  const renotifyMutation = useRenotifyDonors();
  const withdrawMutation = useWithdrawAcceptance();

  const isDonor = !isRequester && request?.acceptances.some((a) => a.donorId === userId && a.status === 'ACTIVE');
  const myAcceptance = request?.acceptances.find((a) => a.donorId === userId);

  const showToast = (message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), TOAST_DURATION_MS);
  };

  const handleResend = () => {
    if (!id) return;
    renotifyMutation.mutate(id, {
      onSuccess: () => showToast("Reminder sent to donors who haven't replied yet."),
      onError: (error) => showToast(toApiError(error).message, true),
    });
  };

  // Failures stay in the open modal, next to the button that caused them
  const handleCancel = () => {
    if (!id) return;
    cancelMutation.mutate(id, {
      onSuccess: () => {
        setShowCancelModal(false);
        showToast('Request cancelled.');
      },
    });
  };

  const handleWithdraw = () => {
    if (!id) return;
    withdrawMutation.mutate(
      { id, reason: withdrawReason },
      {
        onSuccess: () => {
          setShowWithdrawModal(false);
          showToast('You have withdrawn from this request.');
          setTimeout(() => router.back(), TOAST_DURATION_MS);
        },
      }
    );
  };

  const closeCancelModal = () => {
    if (cancelMutation.isPending) return;
    setShowCancelModal(false);
    cancelMutation.reset();
  };

  const closeWithdrawModal = () => {
    if (withdrawMutation.isPending) return;
    setShowWithdrawModal(false);
    withdrawMutation.reset();
  };

  // Wait for the invitations, or invited donors would briefly show up here too
  const directDonors =
    request && !invitationsLoading ? getDonorsWithoutInvitation(request.acceptances, invitations) : [];

  const canConfirm = canReviewDonation(request, userId);
  const canComplete = canMarkComplete(request, userId);

  const handleFindMoreDonors = () => {
    if (!request) return;
    router.push({
      pathname: '/(donors)',
      params: {
        bloodGroup: request.bloodGroup,
        requestId: id,
        requiredUnits: String(request.requiredQuantity),
      },
    } as any);
  };

  const openDonorChat = (donorId: string) => {
    if (id) router.push(chatHref(id, donorId) as any);
  };

  const handleDonorResponsePress = (invitation: Invitation) => {
    if (getInvitationDisplayStatus(invitation) === 'QUESTION') {
      router.push({
        pathname: '/(activity)/donor-response',
        params: { invitationId: invitation.id },
      } as any);
    } else if (invitation.status === 'ACCEPTED') {
      openDonorChat(invitation.donorId);
    }
  };

  const getStatusStyle = (type: string) => {
    switch (type) {
      case 'accepted': return { backgroundColor: '#E6F5ED', color: '#2E9D65' };
      case 'question': return { backgroundColor: '#FEF3E6', color: '#D97706' };
      case 'declined': return { backgroundColor: '#F1F5F9', color: '#64748B' };
      case 'pending': return { backgroundColor: '#E0F2FE', color: '#0284C7' };
      default: return { backgroundColor: '#F1F5F9', color: '#64748B' };
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <AppText style={{ marginTop: 16, color: colors.textSecondary }}>Loading request...</AppText>
      </View>
    );
  }

  // Error state
  if (isError || !request) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <AppText style={{ fontSize: 16, color: colors.primary, textAlign: 'center', marginBottom: 16 }}>
          Failed to load request details
        </AppText>
        <Pressable
          style={{ paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.navy }}
          onPress={() => void refetch()}
        >
          <AppText style={{ fontSize: 14, fontWeight: '600', color: colors.surface }}>Try again</AppText>
        </Pressable>
      </View>
    );
  }

  // Format data for display
  const bloodGroupDisplay = formatBloodGroup(request.bloodGroup);
  const isClosed = isRequestClosed(request.status);
  const acceptedCount = invitations?.filter(i => i.status === 'ACCEPTED').length || 0;
  const totalInvited = invitations?.length || 0;
  const pendingCount = invitations?.filter(i => ['PENDING', 'SENT', 'SEEN'].includes(i.status)).length || 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <View style={styles.headerContent}>
          <AppText style={styles.headerTitle}>Request {id?.slice(0, 12)}</AppText>
          <AppText style={styles.headerSubtitle}>
            Created {new Date(request.requestTime).toLocaleDateString()}
          </AppText>
        </View>
        {!isClosed && (
          <Pressable onPress={handleFindMoreDonors} style={styles.editButton} accessibilityRole="button">
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
              <Circle cx="11" cy="11" r="7" />
              <Path d="m20 20-3.5-3.5" />
            </Svg>
          </Pressable>
        )}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Main request card */}
          <View style={styles.requestCard}>
            <View style={styles.requestCardTop}>
              <View style={styles.bloodGroupBadgeLarge}>
                <AppText style={styles.bloodGroupBadgeLargeText}>{bloodGroupDisplay}</AppText>
              </View>
              <View style={styles.requestCardContent}>
                <AppText style={styles.requestTitle}>{request.requiredQuantity} units needed</AppText>
                <AppText style={styles.requestSubtitle}>
                  {request.location.city}{request.location.district ? `, ${request.location.district}` : ''}
                </AppText>
              </View>
              <View style={styles.urgencyBadge}>
                <AppText style={styles.urgencyBadgeText}>
                  {request.urgency === 'CRITICAL' ? 'Critical' : request.urgency === 'URGENT' ? 'Urgent' : 'Routine'}
                </AppText>
              </View>
            </View>

            <View style={styles.statusBar}>
              <View style={[styles.statusBadge, isClosed ? { backgroundColor: '#F1F5F9' } : { backgroundColor: '#E6F5ED' }]}>
                <AppText style={[styles.statusBadgeText, isClosed ? { color: '#64748B' } : { color: '#2E9D65' }]}>
                  {request.status.replace('_', ' ')}
                </AppText>
              </View>
              <AppText style={styles.progressText}>
                {acceptedCount > 0 ? `${acceptedCount} of ${request.requiredQuantity} units covered` : `${totalInvited} invited`}
              </AppText>
            </View>

            <View style={styles.twoColumnGrid}>
              {request.neededBy && (
                <View style={styles.gridItem}>
                  <AppText style={styles.gridLabel}>Needed by</AppText>
                  <AppText style={styles.gridValue}>{formatRequestTime(request.neededBy)}</AppText>
                </View>
              )}
              <View style={styles.gridItem}>
                <AppText style={styles.gridLabel}>{request.status === 'EXPIRED' ? 'Expired' : 'Request expires'}</AppText>
                <AppText style={styles.gridValue}>{formatRequestTime(request.expiresAt)}</AppText>
              </View>
            </View>

            <View style={styles.messageSection}>
              <AppText style={styles.gridLabel}>{request.hospitalName ? 'Hospital' : 'Location'}</AppText>
              <AppText style={styles.gridValue}>{getRequestPlace(request)}</AppText>
            </View>

            {request.hospitalName && request.location.address && (
              <View style={styles.messageSection}>
                <AppText style={styles.messageLabel}>Address</AppText>
                <AppText style={styles.messageText}>{request.location.address}</AppText>
              </View>
            )}

            {request.patientName && (
              <View style={styles.messageSection}>
                <AppText style={styles.messageLabel}>Patient</AppText>
                <AppText style={styles.messageText}>{request.patientName}</AppText>
              </View>
            )}

            {request.instructions && (
              <View style={styles.messageSection}>
                <AppText style={styles.messageLabel}>Ward / instructions</AppText>
                <AppText style={styles.messageText}>{request.instructions}</AppText>
              </View>
            )}

            {request.message && (
              <View style={styles.messageSection}>
                <AppText style={styles.messageLabel}>Your message</AppText>
                <AppText style={styles.messageText}>{request.message}</AppText>
              </View>
            )}
          </View>

          {/* Donor responses - requester only */}
          {isRequester && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AppText style={styles.sectionTitle}>Donor responses</AppText>
                <AppText style={styles.sectionMeta}>{totalInvited} invited</AppText>
              </View>
              <View style={styles.donorsList}>
                {invitationsLoading ? (
                  <View style={styles.pendingItem}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <AppText style={styles.pendingText}>Loading responses...</AppText>
                  </View>
                ) : invitations && invitations.length > 0 ? (
                  <>
                    {markWithdrawnDonors(invitations, request.acceptances).map((invitation) => {
                      const displayStatus = getInvitationDisplayStatus(invitation);
                      const statusDisplay = getInvitationStatusDisplay(displayStatus);
                      const statusStyle = getStatusStyle(statusDisplay.type);
                      const donorName = invitation.donorName || `Donor #${invitation.donorId.slice(-4)}`;
                      const isAnonymous = !invitation.donorName;

                      return (
                        <Pressable
                          key={invitation.id}
                          style={styles.donorItem}
                          onPress={() => handleDonorResponsePress(invitation)}
                          accessibilityRole="button"
                          disabled={!['QUESTION', 'ACCEPTED'].includes(displayStatus)}
                        >
                          <View style={[styles.avatar, isAnonymous && styles.avatarAnonymous]}>
                            <AppText style={styles.avatarText}>{getInitials(donorName)}</AppText>
                          </View>
                          <View style={styles.donorContent}>
                            <AppText style={styles.donorName}>{donorName}</AppText>
                            <AppText style={styles.donorDetails}>
                              {formatBloodGroup(invitation.bloodGroup)} · {statusDisplay.label}
                            </AppText>
                          </View>
                          <View style={[styles.donorStatusBadge, { backgroundColor: statusStyle.backgroundColor }]}>
                            <AppText style={[styles.donorStatusText, { color: statusStyle.color }]}>
                              {statusDisplay.label}
                            </AppText>
                          </View>
                          {invitation.status === 'ACCEPTED' && (
                            <View style={styles.donorActions}>
                              {!isClosed && (
                                <Pressable
                                  style={styles.scheduleIconButton}
                                  onPress={() => router.push({
                                    pathname: '/(activity)/schedule-donation',
                                    params: {
                                      requestId: id,
                                      donorId: invitation.donorId,
                                      requesterName: invitation.donorName || 'Donor',
                                    },
                                  } as any)}
                                  accessibilityRole="button"
                                  accessibilityLabel="Schedule donation"
                                >
                                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                                    <Rect x="3" y="5" width="18" height="16" rx="2" />
                                    <Path d="M3 10h18M8 3v4M16 3v4" />
                                  </Svg>
                                </Pressable>
                              )}
                              <Pressable
                                style={styles.chatButton}
                                onPress={() => openDonorChat(invitation.donorId)}
                                accessibilityRole="button"
                                accessibilityLabel="Open chat"
                              >
                                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                                  <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                                </Svg>
                              </Pressable>
                            </View>
                          )}
                          {displayStatus === 'QUESTION' && (
                            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
                              <Path d="m9 18 6-6-6-6" />
                            </Svg>
                          )}
                        </Pressable>
                      );
                    })}
                    {pendingCount > 0 && (
                      <View style={styles.pendingItem}>
                        <View style={styles.pendingIcon}>
                          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
                            <Circle cx="12" cy="12" r="9" />
                            <Path d="M12 7v5l3 2" />
                          </Svg>
                        </View>
                        <AppText style={styles.pendingText}>
                          {pendingCount} donor{pendingCount !== 1 ? 's' : ''} haven&apos;t replied yet
                        </AppText>
                      </View>
                    )}
                  </>
                ) : directDonors.length > 0 ? null : (
                  <View style={styles.pendingItem}>
                    <View style={styles.pendingIcon}>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
                        <Circle cx="12" cy="12" r="9" />
                        <Path d="M12 8v5M12 16h.01" />
                      </Svg>
                    </View>
                    <AppText style={styles.pendingText}>No donors invited yet</AppText>
                  </View>
                )}
                {directDonors.map((acceptance) => (
                  <DirectDonorItem
                    key={acceptance.id}
                    acceptance={acceptance}
                    onPress={() => openDonorChat(acceptance.donorId)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Timeline - dynamic based on real lifecycle data */}
          <View style={styles.timelineCard}>
            <AppText style={styles.sectionTitle}>Request timeline</AppText>
            <View style={styles.timeline}>
              {/* 1. Request Created - always completed */}
              <TimelineItem
                completed
                title="Submitted"
                subtitle={formatTime(request.requestTime)}
              />

              {/* 2. Donors Notified - completed if any invitations sent */}
              <TimelineItem
                completed={request.timeline.invitationsSent > 0 || request.timeline.alertedDonorCount > 0}
                title="Searching for donors"
                subtitle={
                  request.timeline.invitationsSent > 0 || request.timeline.alertedDonorCount > 0
                    ? `${request.timeline.alertedDonorCount + request.timeline.invitationsSent} ${bloodGroupDisplay} donors notified`
                    : undefined
                }
              />

              {/* 3. Responses Received - completed if any responses */}
              <TimelineItem
                completed={request.timeline.invitationsAccepted > 0 || request.timeline.invitationsDeclined > 0}
                title="Donor responses"
                subtitle={
                  request.timeline.invitationsAccepted > 0 || request.timeline.invitationsDeclined > 0
                    ? `${request.timeline.invitationsAccepted} accepted · ${request.timeline.invitationsPending} pending`
                    : request.timeline.invitationsPending > 0
                    ? `${request.timeline.invitationsPending} awaiting response`
                    : undefined
                }
              />

              {/* 4. Donor Accepted - completed if status is ACCEPTED or later */}
              <TimelineItem
                completed={['ACCEPTED', 'PENDING_APPROVAL', 'FULFILLED', 'DISPUTED'].includes(request.status)}
                title="Donor accepted"
                subtitle={
                  request.acceptedCount > 0
                    ? `${request.acceptedCount} donor${request.acceptedCount > 1 ? 's' : ''} confirmed${isClosed ? '' : ' · chat open'}`
                    : undefined
                }
              />

              {/* 5. Donation Marked - completed if donatedAt exists */}
              <TimelineItem
                completed={!!request.timeline.donatedAt}
                title="Donation completed by donor"
                subtitle={request.timeline.donatedAt ? formatTime(request.timeline.donatedAt) : undefined}
              />

              {/* 6. Awaiting Confirmation - completed if completionRequestedAt exists */}
              <TimelineItem
                completed={!!request.timeline.completionRequestedAt}
                title="Awaiting your confirmation"
                subtitle={request.timeline.completionRequestedAt ? formatTime(request.timeline.completionRequestedAt) : undefined}
              />

              {/* 7. Verified Completed - completed if status is FULFILLED */}
              <TimelineItem
                completed={request.status === 'FULFILLED'}
                title="Verified completed"
                subtitle={request.timeline.completedAt ? formatTime(request.timeline.completedAt) : undefined}
                isLast
              />

              {/* Show disputed status if applicable */}
              {request.status === 'DISPUTED' && (
                <TimelineItem
                  completed
                  warning
                  title="Disputed"
                  subtitle={request.timeline.disputeReason || 'Under review'}
                  isLast
                />
              )}

              {/* Show how the request ended, if it was not fulfilled */}
              {isClosed && (
                <TimelineItem
                  completed
                  warning
                  title={request.status === 'EXPIRED' ? 'Expired' : 'Cancelled'}
                  subtitle={
                    request.status === 'EXPIRED'
                      ? 'Not enough donors accepted in time'
                      : 'Request was cancelled'
                  }
                  isLast
                />
              )}
            </View>
          </View>

          {/* Action buttons - only while the request is open */}
          {!isClosed && isRequester && (
            <>
              <View style={styles.twoColumnGrid}>
                <Pressable
                  style={[styles.secondaryButton, renotifyMutation.isPending && { opacity: 0.6 }]}
                  onPress={handleResend}
                  disabled={renotifyMutation.isPending}
                  accessibilityRole="button"
                >
                  {renotifyMutation.isPending ? (
                    <ActivityIndicator size="small" color={colors.navy} />
                  ) : (
                    <>
                      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                        <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
                      </Svg>
                      <AppText style={styles.secondaryButtonText}>Resend alerts</AppText>
                    </>
                  )}
                </Pressable>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={handleFindMoreDonors}
                  accessibilityRole="button"
                >
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Circle cx="11" cy="11" r="7" />
                    <Path d="m20 20-3.5-3.5" />
                  </Svg>
                  <AppText style={styles.secondaryButtonText}>Find donors</AppText>
                </Pressable>
              </View>

              <Pressable
                style={canConfirm ? styles.primaryActionButton : styles.disabledButton}
                onPress={() =>
                  router.push({ pathname: '/(activity)/confirm-donation', params: { requestId: id } } as any)
                }
                accessibilityRole="button"
                accessibilityState={{ disabled: !canConfirm }}
                disabled={!canConfirm}
              >
                <AppText style={canConfirm ? styles.primaryActionButtonText : styles.disabledButtonText}>
                  {canConfirm ? 'Confirm donation' : 'Confirm donation (after donor marks it)'}
                </AppText>
              </Pressable>

              {canCancelRequest(request.status) && (
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setShowCancelModal(true)}
                  accessibilityRole="button"
                >
                  <AppText style={styles.cancelButtonText}>Cancel request</AppText>
                </Pressable>
              )}
            </>
          )}

          {/* Donor actions - show withdraw option if donor has active acceptance */}
          {!isClosed && isDonor && myAcceptance?.status === 'ACTIVE' && (
            <>
              <View style={styles.twoColumnGrid}>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => router.push({
                    pathname: '/(activity)/schedule-donation',
                    params: { requestId: id, requesterName: request?.requester.name },
                  } as any)}
                  accessibilityRole="button"
                >
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Rect x="3" y="5" width="18" height="16" rx="2" />
                    <Path d="M3 10h18M8 3v4M16 3v4" />
                  </Svg>
                  <AppText style={styles.secondaryButtonText}>Schedule</AppText>
                </Pressable>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => id && router.push(chatHref(id) as any)}
                  accessibilityRole="button"
                >
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                  </Svg>
                  <AppText style={styles.secondaryButtonText}>Chat</AppText>
                </Pressable>
              </View>

              <Pressable
                style={canComplete ? styles.primaryActionButton : styles.disabledButton}
                onPress={() =>
                  router.push({ pathname: '/(activity)/mark-complete', params: { requestId: id } } as any)
                }
                accessibilityRole="button"
                accessibilityState={{ disabled: !canComplete }}
                disabled={!canComplete}
              >
                <AppText style={canComplete ? styles.primaryActionButtonText : styles.disabledButtonText}>
                  Mark donation complete
                </AppText>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setShowWithdrawModal(true)}
                accessibilityRole="button"
              >
                <AppText style={styles.cancelButtonText}>Withdraw from request</AppText>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>

      {/* Cancel Modal */}
      <Modal visible={showCancelModal} transparent animationType="fade" onRequestClose={closeCancelModal}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.scrim} onPress={closeCancelModal} />
          <View style={styles.modalContent}>
            <AppText style={styles.modalTitle}>Cancel this request?</AppText>
            <AppText style={styles.modalText}>
              Donors who accepted will be told they no longer need to donate, and their chats will be closed. This
              can&apos;t be undone.
            </AppText>
            {cancelMutation.error && <FormError message={toApiError(cancelMutation.error).message} />}
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.modalButtonSecondary}
                onPress={closeCancelModal}
                disabled={cancelMutation.isPending}
                accessibilityRole="button"
              >
                <AppText style={styles.modalButtonSecondaryText}>Keep it</AppText>
              </Pressable>
              <Pressable
                style={[styles.modalButtonPrimary, cancelMutation.isPending && { opacity: 0.6 }]}
                onPress={handleCancel}
                disabled={cancelMutation.isPending}
                accessibilityRole="button"
              >
                {cancelMutation.isPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <AppText style={styles.modalButtonPrimaryText}>Cancel request</AppText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Withdraw Modal - for donors to withdraw their acceptance */}
      <Modal visible={showWithdrawModal} transparent animationType="fade" onRequestClose={closeWithdrawModal}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.scrim} onPress={closeWithdrawModal} />
          <View style={styles.modalContent}>
            <AppText style={styles.modalTitle}>Withdraw from request?</AppText>
            <AppText style={styles.modalText}>
              The requester will be notified that you can no longer donate, and your chat will be closed. You can&apos;t
              accept this request again.
            </AppText>
            <View style={styles.reasonField}>
              <AppText style={styles.reasonLabel}>Reason (shared with requester)</AppText>
              <View style={styles.reasonOptions}>
                {WITHDRAWAL_REASONS.map((reason) => (
                  <Pressable
                    key={reason.value}
                    style={[
                      styles.reasonOption,
                      withdrawReason === reason.value && styles.reasonOptionSelected,
                    ]}
                    onPress={() => setWithdrawReason(reason.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: withdrawReason === reason.value }}
                  >
                    <View style={[styles.radioCircle, withdrawReason === reason.value && styles.radioCircleSelected]}>
                      {withdrawReason === reason.value && <View style={styles.radioDot} />}
                    </View>
                    <AppText style={styles.reasonOptionText}>{reason.label}</AppText>
                  </Pressable>
                ))}
              </View>
            </View>
            {withdrawMutation.error && <FormError message={toApiError(withdrawMutation.error).message} />}
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.modalButtonSecondary}
                onPress={closeWithdrawModal}
                disabled={withdrawMutation.isPending}
                accessibilityRole="button"
              >
                <AppText style={styles.modalButtonSecondaryText}>Stay</AppText>
              </Pressable>
              <Pressable
                style={[styles.modalButtonPrimary, withdrawMutation.isPending && { opacity: 0.6 }]}
                onPress={handleWithdraw}
                disabled={withdrawMutation.isPending}
                accessibilityRole="button"
              >
                {withdrawMutation.isPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <AppText style={styles.modalButtonPrimaryText}>Withdraw</AppText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Toast */}
      {toast && (
        <View style={styles.toast} accessibilityRole="alert" accessibilityLiveRegion="polite">
          <Svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="none"
            stroke={toast.isError ? colors.primaryMuted : '#7FD6A8'}
            strokeWidth={2.4}
          >
            <Path d={toast.isError ? 'M12 8v5M12 16h.01' : 'M5 12l5 5L20 7'} />
          </Svg>
          <AppText style={styles.toastText}>{toast.message}</AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10, minHeight: 64, backgroundColor: colors.surface, gap: 8 },
  backButton: { width: 44, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  headerContent: { flex: 1, gap: 2 },
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.navy },
  headerSubtitle: { fontSize: 12, color: colors.textSecondary },
  editButton: { width: 44, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  scrollView: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 32, gap: 16 },
  requestCard: { padding: 16, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 14 },
  requestCardTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bloodGroupBadgeLarge: { width: 56, height: 56, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  bloodGroupBadgeLargeText: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20, color: colors.surface },
  requestCardContent: { flex: 1, gap: 2 },
  requestTitle: { fontSize: 18, fontWeight: '600', color: colors.navy },
  requestSubtitle: { fontSize: 13, color: colors.textSecondary },
  urgencyBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: '#FDECEE' },
  urgencyBadgeText: { fontSize: 13, fontWeight: '500', color: colors.primary },
  statusBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  statusBadgeText: { fontSize: 13, fontWeight: '500' },
  progressText: { fontSize: 12, fontWeight: '600', color: '#1F2937' },
  twoColumnGrid: { flexDirection: 'row', gap: 8 },
  gridItem: { flex: 1, gap: 2 },
  gridLabel: { fontSize: 12, color: colors.textSecondary },
  gridValue: { fontSize: 15, fontWeight: '600', color: colors.navy },
  messageSection: { gap: 2 },
  messageLabel: { fontSize: 12, color: colors.textSecondary },
  messageText: { fontSize: 13, lineHeight: 18, color: '#1F2937' },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.navy },
  sectionMeta: { fontSize: 12, color: colors.textSecondary },
  donorsList: { borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  donorItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarAnonymous: { backgroundColor: '#6B7280' },
  avatarText: { fontFamily: 'Manrope_700Bold', fontSize: 14, color: colors.surface },
  donorContent: { flex: 1, gap: 2 },
  donorName: { fontSize: 15, fontWeight: '600', color: colors.navy },
  donorDetails: { fontSize: 12, color: colors.textSecondary },
  donorStatusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, marginRight: 4 },
  donorStatusText: { fontSize: 13, fontWeight: '500' },
  donorActions: { flexDirection: 'row', gap: 6 },
  scheduleIconButton: { width: 36, height: 36, borderRadius: 999, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  chatButton: { width: 36, height: 36, borderRadius: 999, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  pendingItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  pendingIcon: { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  pendingText: { flex: 1, fontSize: 14, color: '#64748B' },
  timelineCard: { padding: 16, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 16 },
  timeline: { gap: 0 },
  secondaryButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 36, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  secondaryButtonText: { fontSize: 14, fontWeight: '600', color: colors.navy },
  primaryActionButton: { height: 52, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryActionButtonText: { fontSize: 16, fontWeight: '600', color: colors.surface },
  disabledButton: { height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  disabledButtonText: { fontSize: 16, fontWeight: '600', color: '#94A3B8' },
  cancelButton: { height: 52, borderRadius: 14, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  cancelButtonText: { fontSize: 16, fontWeight: '600', color: '#B01E2E' },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { width: '100%', maxWidth: 360, padding: 24, borderRadius: 20, backgroundColor: colors.surface, gap: 14, shadowColor: 'rgba(0,0,0,0.3)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 1, shadowRadius: 24, elevation: 12 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: colors.navy },
  modalText: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  reasonField: { gap: 8 },
  reasonLabel: { fontSize: 14, fontWeight: '600', color: colors.navy },
  reasonOptions: { gap: 8 },
  reasonOption: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  reasonOptionSelected: { borderColor: colors.primary, backgroundColor: '#FEF2F3' },
  reasonOptionText: { fontSize: 15, color: colors.navy },
  radioCircle: { width: 20, height: 20, borderRadius: 999, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  radioCircleSelected: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 999, backgroundColor: colors.primary },
  modalButtons: { flexDirection: 'row', width: '100%', gap: 10 },
  modalButtonSecondary: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  modalButtonSecondaryText: { fontSize: 15, fontWeight: '600', color: colors.navy },
  modalButtonPrimary: { flex: 1, height: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  modalButtonPrimaryText: { fontSize: 15, fontWeight: '600', color: colors.surface },
  toast: { position: 'absolute', left: 20, right: 20, bottom: 24, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.navy, shadowColor: 'rgba(15,23,42,0.2)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 8 },
  toastText: { flex: 1, fontSize: 15, fontWeight: '500', color: colors.surface },
});
