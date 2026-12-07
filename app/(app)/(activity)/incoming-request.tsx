import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppHeader, AppText } from '@/components/ui';
import {
  useInvitationDetail,
  useAcceptInvitation,
  useDeclineInvitation,
  useAskQuestion,
  type DeclineReason,
} from '@/features/invitations/use-invitations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors, components, radii, spacing, typography } from '@/theme';

/**
 * 18 Incoming Request Screen
 * Design reference: IncomingRequest.dc.html
 *
 * Screen shown to donors when they receive a blood request notification.
 */

type RequestState = 'pending' | 'accepted' | 'declined' | 'asked';

const DECLINE_REASONS: { label: string; value: DeclineReason }[] = [
  { label: 'Not available', value: 'NOT_AVAILABLE' },
  { label: 'Recently donated', value: 'RECENTLY_DONATED' },
  { label: 'Too far', value: 'TOO_FAR' },
];

export default function IncomingRequestScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const invitationId = params.id;

  const [state, setState] = useState<RequestState>('pending');
  const [question, setQuestion] = useState('');
  const [selectedReason, setSelectedReason] = useState<DeclineReason>('NOT_AVAILABLE');

  // Hooks
  const { data: invitation, isLoading, isError } = useInvitationDetail(invitationId || '');
  const acceptMutation = useAcceptInvitation();
  const declineMutation = useDeclineInvitation();
  const askMutation = useAskQuestion();

  const handleAccept = useCallback(async () => {
    if (!invitationId) return;
    try {
      await acceptMutation.mutateAsync(invitationId);
      setState('accepted');
    } catch (error) {
      console.error('Failed to accept:', error);
    }
  }, [invitationId, acceptMutation]);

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
    } catch (error) {
      console.error('Failed to decline:', error);
    }
  }, [invitationId, selectedReason, declineMutation, router]);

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
    } catch (error) {
      console.error('Failed to send question:', error);
    }
  }, [invitationId, question, askMutation]);

  const handleUndo = useCallback(() => setState('pending'), []);

  // Calculate time remaining - memoized to avoid calling Date.now() on every render
  // Must be before early returns to satisfy Rules of Hooks
  const hoursRemaining = useMemo(() => {
    if (!invitation?.expiresAt) return null;
    const expiresAt = new Date(invitation.expiresAt);
    const now = Date.now();
    return Math.max(0, Math.round((expiresAt.getTime() - now) / (1000 * 60 * 60)));
  }, [invitation?.expiresAt]);

  // Loading state
  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Error state
  if (isError || !invitation) {
    return (
      <View style={[styles.container, styles.centered]}>
        <AppText style={styles.errorText}>Failed to load invitation</AppText>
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
                  {invitation.bloodGroup ? formatBloodGroup(invitation.bloodGroup as any) : '?'}
                </AppText>
              </View>
              <View style={styles.requestHeaderContent}>
                <AppText style={styles.requestTitle}>
                  {invitation.requiredQuantity || 1} {(invitation.requiredQuantity || 1) === 1 ? 'unit' : 'units'} needed
                </AppText>
                <AppText style={styles.requestUrgency}>
                  {invitation.urgency === 'CRITICAL' ? 'Emergency' : invitation.urgency === 'URGENT' ? 'Within 24h' : 'Scheduled'}
                </AppText>
              </View>
              {invitation.urgency !== 'ROUTINE' && (
                <View style={styles.urgentBadge}>
                  <AppText style={styles.urgentBadgeText}>
                    {invitation.urgency === 'CRITICAL' ? 'Critical' : 'Urgent'}
                  </AppText>
                </View>
              )}
            </View>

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
                  {invitation.hospitalName || 'Hospital location'}
                </AppText>
                <AppText style={styles.listItemSubtitle}>
                  {invitation.city || invitation.district || 'Unknown location'}
                  {invitation.approxDistanceKm ? ` · ~${invitation.approxDistanceKm.toFixed(1)} km from you` : ''}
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
                  Requested by {invitation.requesterName || 'Anonymous'}
                </AppText>
                <AppText style={styles.listItemSubtitle}>
                  Request sent {(invitation.createdAt || invitation.invitedAt) ? new Date(invitation.createdAt || invitation.invitedAt!).toLocaleDateString() : 'Recently'}
                </AppText>
              </View>
            </View>

            {/* Message */}
            {invitation.message && (
              <View style={styles.messageSection}>
                <AppText style={styles.messageLabel}>Message</AppText>
                <AppText style={styles.messageText}>&quot;{invitation.message}&quot;</AppText>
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
              Your last recorded donation was 2 Aug 2026 (~3.5 months ago). If unsure about eligibility, check
              with the hospital&apos;s blood bank staff before donating.
            </AppText>
          </View>

          {/* Pending state - action buttons */}
          {state === 'pending' && (
            <>
              <View style={{ flex: 1 }} />
              <View style={styles.actionsContainer}>
                <Pressable
                  style={[styles.acceptButton, acceptMutation.isPending && styles.buttonDisabled]}
                  onPress={handleAccept}
                  accessibilityRole="button"
                  disabled={acceptMutation.isPending}
                >
                  {acceptMutation.isPending ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4}>
                        <Path d="M5 12l5 5L20 7" />
                      </Svg>
                      <AppText style={styles.acceptButtonText}>Accept request</AppText>
                    </>
                  )}
                </Pressable>
                <View style={styles.twoColumnGrid}>
                  <Pressable style={styles.secondaryButton} onPress={handleAsk} accessibilityRole="button">
                    <AppText style={styles.secondaryButtonText}>Ask for info</AppText>
                  </Pressable>
                  <Pressable style={styles.secondaryButton} onPress={handleDecline} accessibilityRole="button">
                    <AppText style={styles.secondaryButtonText}>Decline</AppText>
                  </Pressable>
                </View>
                <AppText style={styles.privacyNote}>
                  Accepting opens a private chat. Your phone number stays hidden unless you share it.
                </AppText>
              </View>
            </>
          )}

          {/* Accepted state */}
          {state === 'accepted' && (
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
                    {invitation.requesterName || 'The requester'} has been notified. Chat is now open.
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
                    {invitation.hospitalName || invitation.city || 'Location to be confirmed'}
                    {invitation.approxDistanceKm ? ` (~${invitation.approxDistanceKm.toFixed(1)} km)` : ''}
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
                      requestId: invitation.requestId,
                      donorId: invitation.donorId,
                      requesterName: invitation.requesterName || 'Requester',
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
                  onPress={() => router.push(`/(activity)/chat/${invitation.requestId}` as any)}
                  accessibilityRole="button"
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                  </Svg>
                  <AppText style={styles.openChatButtonText}>Open chat</AppText>
                </Pressable>
              </View>
            </View>
          )}

          {/* Declined state */}
          {state === 'declined' && (
            <View style={styles.declinedCard}>
              <AppText style={styles.declinedTitle}>Decline request?</AppText>
              <AppText style={styles.declinedSubtitle}>
                We&apos;ll let {invitation.requesterName || 'the requester'} know you&apos;re unavailable — no reason is shared unless you add one.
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

          {/* Asked state */}
          {state === 'asked' && (
            <View style={styles.askedCard}>
              <AppText style={styles.askedTitle}>
                Ask {invitation.requesterName || 'requester'} a question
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
