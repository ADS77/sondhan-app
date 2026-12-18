import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import { AppHeader, AppText, FormError } from '@/components/ui';
import {
  useInvitationDetail,
  useInvitationByRequestId,
  useAcceptInvitation,
  useDeclineInvitation,
  useAskQuestion,
  type DeclineReason,
} from '@/features/invitations/use-invitations';
import { chatHref } from '@/features/chat/request-chats';
import { canAskQuestion, getClosedInvitationText } from '@/features/invitations/invitation-rules';
import { ReportBlockLink } from '@/features/safety/report-block-link';
import { useBloodRequestDetail, useAcceptBloodRequest } from '@/features/requests/use-blood-requests';
import { formatBloodGroup, getDonationBlockReason } from '@/features/profile/blood-group';
import { formatRequestTime } from '@/features/requests/request-details';
import { useSessionStore } from '@/stores/session-store';
import { colors, components, radii, spacing, typography } from '@/theme';

/**
 * 18 Incoming Request Screen
 * Design reference: IncomingRequest.dc.html
 *
 * Screen shown to donors when they receive a blood request notification.
 */

type RequestState = 'pending' | 'accepted' | 'declined' | 'asked';

/** Backend limit for questions and answers. */
const MAX_QUESTION_LENGTH = 500;

const DECLINE_REASONS: { label: string; value: DeclineReason }[] = [
  { label: 'Not available', value: 'NOT_AVAILABLE' },
  { label: 'Recently donated', value: 'RECENTLY_DONATED' },
  { label: 'Too far', value: 'TOO_FAR' },
];

export default function IncomingRequestScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; requestId?: string }>();

  // Support both invitationId (via id param) and requestId
  // Notifications typically send requestId, while activity items send invitationId
  const invitationIdFromParam = params.id;
  const requestIdFromParam = params.requestId;

  const [state, setState] = useState<RequestState>('pending');
  const [question, setQuestion] = useState('');
  const [selectedReason, setSelectedReason] = useState<DeclineReason>('NOT_AVAILABLE');

  // If we have invitationId directly, use it
  // Otherwise, look up invitation from incoming list using requestId
  const {
    data: invitationFromRequestId,
    isLoading: isLoadingByRequestId,
    isError: isErrorByRequestId,
    invitationId: resolvedInvitationId,
  } = useInvitationByRequestId(invitationIdFromParam ? undefined : requestIdFromParam);

  // The effective invitation ID to use for all operations
  const invitationId = invitationIdFromParam || resolvedInvitationId;

  // Hooks - fetch detail if we have an invitation ID
  // Only fetch if we have a valid invitationId
  const {
    data: invitationDetail,
    isLoading: isLoadingDetail,
    isError: isErrorDetail,
  } = useInvitationDetail(invitationId || '');

  // Use direct lookup data if available, otherwise use detail fetch
  const invitation = invitationDetail || invitationFromRequestId;

  // Check if we need to fall back to direct request mode
  // This happens when auto-escalation sends URGENT_REQUEST_ALERT without creating an invitation
  const noInvitationFound = !isLoadingByRequestId && requestIdFromParam && !resolvedInvitationId && !invitationIdFromParam;

  // Fetch blood request directly if no invitation found (for auto-escalation alerts)
  const {
    data: directRequest,
    isLoading: isLoadingDirectRequest,
    isError: isErrorDirectRequest,
  } = useBloodRequestDetail(noInvitationFound ? requestIdFromParam : undefined);

  // Determine if we're in "direct request" mode (no invitation, using blood request directly)
  const isDirectRequestMode = noInvitationFound && !!directRequest;

  // Get current user ID to check if they've already accepted
  const currentUserId = useSessionStore((s) => s.profile?.id);
  const ownBloodGroup = useSessionStore((s) => s.profile?.bloodGroup);

  // Check if the current user has already accepted this request
  const userAlreadyAccepted = useMemo(() => {
    if (!currentUserId) return false;

    // Check in directRequest acceptances
    if (directRequest?.acceptances) {
      return directRequest.acceptances.some(
        (a) => a.donorId === currentUserId && a.status === 'ACTIVE'
      );
    }

    // Check if invitation is already accepted
    if (invitation?.status === 'ACCEPTED') {
      return true;
    }

    return false;
  }, [currentUserId, directRequest?.acceptances, invitation?.status]);

  // Compute the effective display state - if user already accepted, show accepted UI
  // This takes precedence over local state to handle navigation from notifications
  const effectiveState = userAlreadyAccepted && state === 'pending' ? 'accepted' : state;

  // Loading: either lookup is loading OR (we have invitationId and detail is loading) OR loading direct request
  const isLoading = isLoadingByRequestId || (!!invitationId && isLoadingDetail) || (noInvitationFound && isLoadingDirectRequest);

  // Error scenarios:
  // 1. We had requestId but lookup failed (API error)
  // 2. We had invitationId but detail fetch failed
  // 3. We tried direct request fallback but that also failed
  const isError = isErrorByRequestId || isErrorDetail || (noInvitationFound && isErrorDirectRequest && !directRequest);

  // Mutations - use invitation accept or direct request accept based on mode
  const acceptInvitationMutation = useAcceptInvitation();
  const acceptRequestMutation = useAcceptBloodRequest();
  const declineMutation = useDeclineInvitation();
  const askMutation = useAskQuestion();

  // Unified accept mutation state
  const acceptMutation = isDirectRequestMode ? acceptRequestMutation : acceptInvitationMutation;

  const actionError = acceptMutation.error ?? declineMutation.error ?? askMutation.error;

  const handleAccept = useCallback(async () => {
    if (isDirectRequestMode) {
      // Direct request acceptance - no invitation exists
      if (!requestIdFromParam) return;
      try {
        await acceptRequestMutation.mutateAsync(requestIdFromParam);
        setState('accepted');
      } catch {
        // Shown through actionError
      }
    } else {
      // Standard invitation acceptance
      if (!invitationId) return;
      try {
        await acceptInvitationMutation.mutateAsync(invitationId);
        setState('accepted');
      } catch {
        // Shown through actionError
      }
    }
  }, [isDirectRequestMode, requestIdFromParam, invitationId, acceptRequestMutation, acceptInvitationMutation]);

  const handleDecline = useCallback(() => setState('declined'), []);

  const handleConfirmDecline = useCallback(async () => {
    if (!invitationId) return;
    try {
      await declineMutation.mutateAsync({
        invitationId,
        reason: selectedReason,
        shareReason: false,
      });
      router.back();
    } catch {
      // Shown through actionError
    }
  }, [invitationId, selectedReason, declineMutation, router]);

  const latestQuestion = invitation?.latestQuestion;
  const canAsk = canAskQuestion(latestQuestion);
  const closedText = getClosedInvitationText(invitation?.status);

  const handleAsk = useCallback(() => setState('asked'), []);

  const handleSendQuestion = useCallback(async () => {
    if (!invitationId || !question.trim()) return;
    try {
      await askMutation.mutateAsync({
        invitationId,
        question: question.trim(),
      });
      setState('pending');
      setQuestion('');
    } catch {
      // Shown through actionError
    }
  }, [invitationId, question, askMutation]);

  const handleUndo = useCallback(() => setState('pending'), []);

  // Create a unified display object that works for both invitation and direct request modes
  // This normalizes the data structure so the UI can render consistently
  // Must be before early returns to satisfy Rules of Hooks
  const displayData = useMemo(() => {
    if (invitation) {
      return {
        bloodGroup: invitation.bloodGroup,
        requiredQuantity: invitation.requiredQuantity || 1,
        urgency: invitation.urgency,
        hospitalName: invitation.hospitalName,
        city: invitation.city,
        district: invitation.district,
        approxDistanceKm: invitation.approxDistanceKm,
        requesterId: invitation.requesterId,
        requesterName: invitation.requesterName,
        message: invitation.message,
        createdAt: invitation.createdAt || invitation.invitedAt,
        expiresAt: invitation.expiresAt,
        neededBy: invitation.neededBy,
        requestId: invitation.requestId,
        // Multi-donor fields (not available from invitation, default to full quantity needed)
        acceptedCount: 0,
        remainingUnits: invitation.requiredQuantity || 1,
      };
    }
    if (directRequest) {
      return {
        bloodGroup: directRequest.bloodGroup,
        requiredQuantity: directRequest.requiredQuantity || 1,
        urgency: directRequest.urgency,
        hospitalName: directRequest.hospitalName || directRequest.location?.address,
        city: directRequest.location?.city,
        district: directRequest.location?.district,
        approxDistanceKm: undefined, // Not available from blood request directly
        requesterId: directRequest.requester?.id,
        requesterName: directRequest.requester?.name || 'Someone',
        message: directRequest.message,
        createdAt: directRequest.requestTime,
        expiresAt: directRequest.expiresAt,
        neededBy: directRequest.neededBy,
        requestId: directRequest.id,
        // Multi-donor fields from blood request
        acceptedCount: directRequest.acceptedCount ?? 0,
        remainingUnits: directRequest.remainingUnits ?? (directRequest.requiredQuantity || 1),
      };
    }
    return null;
  }, [invitation, directRequest]);

  // Check if the request still needs donors
  const needsMoreDonors = displayData ? displayData.remainingUnits > 0 : true;
  const blockReason = getDonationBlockReason(ownBloodGroup, displayData?.bloodGroup);

  // Calculate time remaining
  // Note: This recalculates on each render which is acceptable since it's a simple calculation
  // and we want to show accurate time remaining
  const hoursRemaining = (() => {
    if (!displayData?.expiresAt) return null;
    const expiresAt = new Date(displayData.expiresAt);
    const now = Date.now();
    return Math.max(0, Math.round((expiresAt.getTime() - now) / (1000 * 60 * 60)));
  })();

  // Loading state
  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Error state - provide more context based on the error type
  // Allow rendering if we have either invitation OR directRequest data
  if (isError || (!invitation && !isDirectRequestMode)) {
    const errorMessage = noInvitationFound && !directRequest
      ? 'This request may have expired or already been responded to.'
      : 'Failed to load invitation';

    return (
      <View style={[styles.container, styles.centered]}>
        <AppText style={styles.errorText}>{errorMessage}</AppText>
        <Pressable style={styles.retryButton} onPress={() => router.back()}>
          <AppText style={styles.retryButtonText}>Go back</AppText>
        </Pressable>
      </View>
    );
  }

  // Final check - ensure we have display data
  if (!displayData) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppText style={styles.errorText}>Unable to load request details</AppText>
        <Pressable style={styles.retryButton} onPress={() => router.back()}>
          <AppText style={styles.retryButtonText}>Go back</AppText>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <AppHeader
        title="Blood request for you"
        backAction="back"
        rightAction={
          hoursRemaining !== null ? (
            <AppText variant="caption" color="textSecondary" style={styles.expiresText}>
              Expires in {hoursRemaining} h
            </AppText>
          ) : undefined
        }
      />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Request card */}
          <View style={styles.requestCard}>
            {/* Pink header */}
            <View style={styles.requestHeader}>
              <View style={styles.bloodGroupBadgeLarge}>
                <AppText style={styles.bloodGroupBadgeLargeText}>
                  {displayData.bloodGroup ? formatBloodGroup(displayData.bloodGroup as any) : '?'}
                </AppText>
              </View>
              <View style={styles.requestHeaderContent}>
                <AppText style={styles.requestTitle}>
                  {displayData.acceptedCount > 0
                    ? `${displayData.remainingUnits} of ${displayData.requiredQuantity} ${displayData.requiredQuantity === 1 ? 'unit' : 'units'} still needed`
                    : `${displayData.requiredQuantity} ${displayData.requiredQuantity === 1 ? 'unit' : 'units'} needed`}
                </AppText>
                <AppText style={styles.requestUrgency}>
                  {displayData.urgency === 'CRITICAL' ? 'Emergency' : displayData.urgency === 'URGENT' ? 'Within 24h' : 'Scheduled'}
                  {displayData.acceptedCount > 0 && ` · ${displayData.acceptedCount} donor${displayData.acceptedCount === 1 ? '' : 's'} accepted`}
                </AppText>
              </View>
              {displayData.urgency !== 'ROUTINE' && (
                <View style={styles.urgentBadge}>
                  <AppText style={styles.urgentBadgeText}>
                    {displayData.urgency === 'CRITICAL' ? 'Critical' : 'Urgent'}
                  </AppText>
                </View>
              )}
            </View>

            {displayData.neededBy && (
              <View style={styles.listItem}>
                <View style={styles.iconContainer}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M12 7v5l3 2" />
                  </Svg>
                </View>
                <View style={styles.listItemContent}>
                  <AppText style={styles.listItemTitle}>{formatRequestTime(displayData.neededBy)}</AppText>
                  <AppText style={styles.listItemSubtitle}>When the blood is needed</AppText>
                </View>
              </View>
            )}

            {/* Hospital info */}
            <View style={styles.listItem}>
              <View style={styles.iconContainer}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Rect x="4" y="3" width="16" height="18" rx="2" />
                  <Path d="M12 7v6M9 10h6M10 21v-4h4v4" />
                </Svg>
              </View>
              <View style={styles.listItemContent}>
                <AppText style={styles.listItemTitle}>
                  {displayData.hospitalName || 'Hospital location'}
                </AppText>
                <AppText style={styles.listItemSubtitle}>
                  {displayData.city || displayData.district || 'Unknown location'}
                  {displayData.approxDistanceKm ? ` · ~${displayData.approxDistanceKm.toFixed(1)} km from you` : ''}
                </AppText>
              </View>
            </View>

            {/* Requester info */}
            <View style={styles.listItem}>
              <View style={styles.iconContainer}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Circle cx="12" cy="8" r="4" />
                  <Path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                </Svg>
              </View>
              <View style={styles.listItemContent}>
                <AppText style={styles.listItemTitle}>
                  Requested by {displayData.requesterName || 'Anonymous'}
                </AppText>
                <AppText style={styles.listItemSubtitle}>
                  Request sent {displayData.createdAt ? new Date(displayData.createdAt).toLocaleDateString() : 'Recently'}
                </AppText>
              </View>
            </View>

            {/* Message */}
            {displayData.message && (
              <View style={styles.messageSection}>
                <AppText style={styles.messageLabel}>Message</AppText>
                <AppText style={styles.messageText}>&quot;{displayData.message}&quot;</AppText>
              </View>
            )}
          </View>

          {/* Eligibility note */}
          <View style={styles.note}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.textSecondary}
              strokeWidth={1.8}
              style={{ marginTop: 2 }}
            >
              <Circle cx="12" cy="12" r="9" />
              <Path d="M12 11v5M12 8h.01" />
            </Svg>
            <AppText style={styles.noteText}>
              If unsure about eligibility, check with the hospital&apos;s blood bank staff before donating.
            </AppText>
          </View>

          {actionError && <FormError message={toApiError(actionError).message} />}

          {latestQuestion && (
            <View style={styles.questionCard} accessibilityLiveRegion="polite">
              <AppText style={styles.messageLabel}>You asked</AppText>
              <AppText style={styles.messageText}>{latestQuestion.question}</AppText>
              <AppText style={styles.messageLabel}>{displayData.requesterName || 'The requester'}</AppText>
              <AppText style={styles.messageText}>
                {latestQuestion.answer || "No answer yet. We'll notify you when they reply."}
              </AppText>
            </View>
          )}

          {closedText && (
            <View style={styles.note}>
              <AppText style={styles.noteText}>{closedText}</AppText>
            </View>
          )}

          {/* Pending state - action buttons */}
          {effectiveState === 'pending' && !closedText && (
            <>
              <View style={{ flex: 1 }} />
              <View style={styles.actionsContainer}>
                {needsMoreDonors && blockReason && (
                  <View style={styles.note}>
                    <AppText style={styles.noteText}>{blockReason}</AppText>
                  </View>
                )}
                {/* Show message if no more donors needed */}
                {!needsMoreDonors && (
                  <View style={styles.fullyMetBanner}>
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.success} strokeWidth={2}>
                      <Circle cx="12" cy="12" r="10" />
                      <Path d="M9 12l2 2 4-4" />
                    </Svg>
                    <AppText style={styles.fullyMetText}>
                      This request has enough donors. Thank you for your willingness to help!
                    </AppText>
                  </View>
                )}
                <Pressable
                  style={[
                    styles.acceptButton,
                    (acceptMutation.isPending || !needsMoreDonors || !!blockReason) && styles.buttonDisabled,
                  ]}
                  onPress={handleAccept}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: acceptMutation.isPending || !needsMoreDonors || !!blockReason }}
                  disabled={acceptMutation.isPending || !needsMoreDonors || !!blockReason}
                >
                  {acceptMutation.isPending ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4}>
                        <Path d="M5 12l5 5L20 7" />
                      </Svg>
                      <AppText style={styles.acceptButtonText}>
                        {needsMoreDonors ? 'Accept request' : 'Request fulfilled'}
                      </AppText>
                    </>
                  )}
                </Pressable>
                {/* Ask and Decline only available in invitation mode */}
                {!isDirectRequestMode && (
                  <View style={styles.twoColumnGrid}>
                    <Pressable
                      style={[styles.secondaryButton, !canAsk && styles.buttonDisabled]}
                      onPress={handleAsk}
                      disabled={!canAsk}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !canAsk }}
                    >
                      <AppText style={styles.secondaryButtonText}>Ask for info</AppText>
                    </Pressable>
                    <Pressable style={styles.secondaryButton} onPress={handleDecline} accessibilityRole="button">
                      <AppText style={styles.secondaryButtonText}>Decline</AppText>
                    </Pressable>
                  </View>
                )}
                <AppText style={styles.privacyNote}>
                  Accepting opens a private chat. Your phone number stays hidden unless you share it.
                </AppText>
              </View>
            </>
          )}

          {/* Accepted state */}
          {effectiveState === 'accepted' && (
            <View style={styles.acceptedCard}>
              <View style={styles.acceptedRow}>
                <View style={styles.successIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={2.4}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                </View>
                <View style={styles.acceptedContent}>
                  <AppText style={styles.acceptedTitle}>You accepted — thank you</AppText>
                  <AppText style={styles.acceptedSubtitle}>
                    {displayData.requesterName || 'The requester'} has been notified. Chat is now open.
                  </AppText>
                </View>
              </View>

              {/* Location confirmation */}
              <View style={styles.locationConfirmCard}>
                <View style={styles.locationConfirmIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth={1.8}>
                    <Path d="M12 2a7 7 0 0 1 7 7c0 5.25-7 13-7 13S5 14.25 5 9a7 7 0 0 1 7-7z" />
                    <Circle cx="12" cy="9" r="2.5" />
                  </Svg>
                </View>
                <View style={styles.locationConfirmContent}>
                  <AppText style={styles.locationConfirmLabel}>Donation location</AppText>
                  <AppText style={styles.locationConfirmText}>
                    {displayData.hospitalName || displayData.city || 'Location to be confirmed'}
                    {displayData.approxDistanceKm ? ` (~${displayData.approxDistanceKm.toFixed(1)} km)` : ''}
                  </AppText>
                </View>
              </View>

              {/* Action buttons */}
              <View style={styles.acceptedActions}>
                <Pressable
                  style={styles.scheduleButton}
                  onPress={() => router.push({
                    pathname: '/(activity)/schedule-donation',
                    params: {
                      requestId: displayData.requestId,
                      requesterName: displayData.requesterName || 'Requester',
                    },
                  } as any)}
                  accessibilityRole="button"
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                    <Rect x="3" y="5" width="18" height="16" rx="2" />
                    <Path d="M3 10h18M8 3v4M16 3v4" />
                  </Svg>
                  <AppText style={styles.scheduleButtonText}>Schedule donation time</AppText>
                </Pressable>
                <Pressable
                  style={styles.openChatButton}
                  onPress={() => router.push(chatHref(displayData.requestId) as any)}
                  accessibilityRole="button"
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                  </Svg>
                  <AppText style={styles.openChatButtonText}>Open chat</AppText>
                </Pressable>
                <Pressable
                  style={styles.openChatButton}
                  onPress={() => router.push(`/(requests)/${displayData.requestId}` as any)}
                  accessibilityRole="button"
                  accessibilityHint="Mark the donation complete or withdraw from there"
                >
                  <AppText style={styles.openChatButtonText}>View request</AppText>
                </Pressable>
              </View>
            </View>
          )}

          {/* Declined state - only available in invitation mode */}
          {effectiveState === 'declined' && !isDirectRequestMode && (
            <View style={styles.declinedCard}>
              <AppText style={styles.declinedTitle}>Decline request?</AppText>
              <AppText style={styles.declinedSubtitle}>
                We&apos;ll let {displayData.requesterName || 'the requester'} know you can&apos;t donate. Your reason stays private.
              </AppText>
              <View style={styles.pillsRow}>
                {DECLINE_REASONS.map((reason) => (
                  <Pressable
                    key={reason.value}
                    style={[styles.pill, selectedReason === reason.value && styles.pillSelected]}
                    onPress={() => setSelectedReason(reason.value)}
                    accessibilityRole="button"
                  >
                    <AppText style={[styles.pillText, selectedReason === reason.value && styles.pillTextSelected]}>
                      {reason.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
              <View style={styles.twoColumnGrid}>
                <Pressable style={styles.undoButton} onPress={handleUndo} accessibilityRole="button">
                  <AppText style={styles.undoButtonText}>Cancel</AppText>
                </Pressable>
                <Pressable
                  style={[styles.declineConfirmButton, declineMutation.isPending && styles.buttonDisabled]}
                  onPress={handleConfirmDecline}
                  accessibilityRole="button"
                  disabled={declineMutation.isPending}
                >
                  {declineMutation.isPending ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <AppText style={styles.declineConfirmButtonText}>Confirm decline</AppText>
                  )}
                </Pressable>
              </View>
            </View>
          )}

          {/* Asked state - only available in invitation mode */}
          {effectiveState === 'asked' && !isDirectRequestMode && (
            <View style={styles.askedCard}>
              <AppText style={styles.askedTitle}>
                Ask {displayData.requesterName || 'requester'} a question
              </AppText>
              <View style={styles.pillsRow}>
                {['Is parking available?', 'Which ward?', 'Can the time change?'].map((q) => (
                  <Pressable
                    key={q}
                    style={styles.pill}
                    onPress={() => setQuestion(q)}
                    accessibilityRole="button"
                  >
                    <AppText style={styles.pillText}>{q}</AppText>
                  </Pressable>
                ))}
              </View>
              <TextInput
                style={styles.input}
                placeholder="Type your question…"
                maxLength={MAX_QUESTION_LENGTH}
                placeholderTextColor="#64748B"
                value={question}
                onChangeText={setQuestion}
                multiline
              />
              <View style={styles.twoColumnGrid}>
                <Pressable style={styles.secondaryButtonSmall} onPress={handleUndo} accessibilityRole="button">
                  <AppText style={styles.secondaryButtonText}>Back</AppText>
                </Pressable>
                <Pressable
                  style={[styles.primaryButtonSmall, (askMutation.isPending || !question.trim()) && styles.buttonDisabled]}
                  onPress={handleSendQuestion}
                  accessibilityRole="button"
                  disabled={askMutation.isPending || !question.trim()}
                >
                  {askMutation.isPending ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <AppText style={styles.primaryButtonSmallText}>Send question</AppText>
                  )}
                </Pressable>
              </View>
            </View>
          )}

          {displayData.requesterId && (
            <ReportBlockLink
              userId={displayData.requesterId}
              userName={displayData.requesterName || 'this person'}
            />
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
  expiresText: {
    paddingRight: spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
    gap: spacing.base,
  },
  requestCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing['base+'],
    paddingHorizontal: spacing.base,
    backgroundColor: colors.primaryLight,
    gap: spacing['md+'],
  },
  bloodGroupBadgeLarge: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeLargeText: {
    ...typography.h1,
    color: colors.textInverse,
  },
  requestHeaderContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  requestTitle: {
    ...typography.h2,
    color: colors.navy,
  },
  requestUrgency: {
    ...typography.bodySmall,
    color: colors.primaryDark,
  },
  urgentBadge: {
    paddingHorizontal: spacing['sm+'],
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
  },
  urgentBadgeText: {
    ...typography.bodySmall,
    fontWeight: '500',
    color: colors.warningDark,
  },
  listItem: {
    flexDirection: 'row',
    padding: spacing['md+'],
    paddingHorizontal: spacing.base,
    gap: spacing.md,
    borderTopWidth: components.border.default,
    borderTopColor: colors.border,
  },
  iconContainer: {
    width: components.iconButton.size,
    height: components.iconButton.size,
    borderRadius: radii.full,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  listItemTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
  },
  listItemSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  questionCard: {
    gap: spacing.xs,
    padding: spacing.base,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  messageSection: {
    padding: spacing['md+'],
    paddingHorizontal: spacing.base,
    gap: spacing.xs,
  },
  messageLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  messageText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: components.border.default,
    borderColor: colors.border,
  },
  noteText: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  actionsContainer: {
    gap: spacing['sm+'],
  },
  fullyMetBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.successSurface,
    borderWidth: components.border.default,
    borderColor: colors.successMuted,
  },
  fullyMetText: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.success,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: components.button.height,
    borderRadius: components.button.radius,
    backgroundColor: colors.success,
  },
  acceptButtonText: {
    ...typography.button,
    color: colors.textInverse,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryButton: {
    flex: 1,
    height: components.button.height,
    borderRadius: components.button.radius,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...typography.button,
    color: colors.navy,
  },
  privacyNote: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  acceptedCard: {
    padding: spacing.base,
    borderRadius: radii.lg,
    backgroundColor: colors.successSurface,
    borderWidth: components.border.default,
    borderColor: colors.successMuted,
    gap: spacing.md,
  },
  acceptedRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  successIcon: {
    width: components.iconButton.size,
    height: components.iconButton.size,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.successMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptedContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  acceptedTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
  },
  acceptedSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  locationConfirmCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    gap: spacing['sm+'],
  },
  locationConfirmIcon: {
    width: components.iconButton.sizeSmall,
    height: components.iconButton.sizeSmall,
    borderRadius: radii.sm,
    backgroundColor: colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationConfirmContent: {
    flex: 1,
    gap: spacing.xxs,
  },
  locationConfirmLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  locationConfirmText: {
    ...typography.body,
    fontWeight: '500',
    color: colors.navy,
  },
  acceptedActions: {
    gap: spacing['sm+'],
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: components.button.height,
    borderRadius: components.button.radius,
    backgroundColor: colors.navy,
  },
  scheduleButtonText: {
    ...typography.button,
    color: colors.textInverse,
  },
  openChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: components.button.height,
    borderRadius: components.button.radius,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  openChatButtonText: {
    ...typography.button,
    color: colors.navy,
  },
  declinedCard: {
    padding: spacing.base,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    gap: spacing['sm+'],
  },
  declinedTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
  },
  declinedSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  pill: {
    paddingHorizontal: spacing['md+'],
    paddingVertical: spacing['sm+'],
    borderRadius: radii.full,
    backgroundColor: colors.background,
    borderWidth: components.border.default,
    borderColor: colors.border,
  },
  pillSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  pillText: {
    ...typography.body,
    color: colors.navy,
  },
  pillTextSelected: {
    color: colors.textInverse,
  },
  undoButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing['md+'],
    height: components.iconButton.sizeSmall,
    borderRadius: radii.sm,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoButtonText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  askedCard: {
    padding: spacing.base,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    gap: spacing['sm+'],
  },
  askedTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.navy,
  },
  input: {
    minHeight: components.input.height,
    maxHeight: 120,
    paddingHorizontal: components.input.horizontalPadding,
    paddingVertical: spacing['md+'],
    borderRadius: components.input.radius,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...typography.body,
    color: colors.navy,
  },
  secondaryButtonSmall: {
    flex: 1,
    height: components.iconButton.sizeSmall,
    borderRadius: radii.sm,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonSmall: {
    flex: 1,
    height: components.iconButton.sizeSmall,
    borderRadius: radii.sm,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonSmallText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textInverse,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...typography.body,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.base,
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing['sm+'],
    borderRadius: radii.sm,
    backgroundColor: colors.navy,
  },
  retryButtonText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textInverse,
  },
  declineConfirmButton: {
    flex: 1,
    height: components.iconButton.sizeSmall,
    borderRadius: radii.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineConfirmButtonText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textInverse,
  },
});
