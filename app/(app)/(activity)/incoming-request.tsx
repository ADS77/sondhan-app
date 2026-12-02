import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import {
  useInvitationDetail,
  useAcceptInvitation,
  useDeclineInvitation,
  useAskQuestion,
  type DeclineReason,
} from '@/features/invitations/use-invitations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors } from '@/theme';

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
  const insets = useSafeAreaInsets();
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

  const handleAccept = async () => {
    if (!invitationId) return;
    try {
      await acceptMutation.mutateAsync(invitationId);
      setState('accepted');
    } catch (error) {
      console.error('Failed to accept:', error);
    }
  };

  const handleDecline = () => setState('declined');

  const handleConfirmDecline = async () => {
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
  };

  const handleAsk = () => setState('asked');

  const handleSendQuestion = async () => {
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
  };

  const handleUndo = () => setState('pending');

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

  // Calculate time remaining
  const expiresAt = invitation.expiresAt ? new Date(invitation.expiresAt) : null;
  const hoursRemaining = expiresAt
    ? Math.max(0, Math.round((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60)))
    : null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Blood request for you</AppText>
        <AppText style={styles.expiresText}>
          {hoursRemaining !== null ? `Expires in ${hoursRemaining} h` : ''}
        </AppText>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Request card */}
          <View style={styles.requestCard}>
            {/* Pink header */}
            <View style={styles.requestHeader}>
              <View style={styles.bloodGroupBadgeLarge}>
                <AppText style={styles.bloodGroupBadgeLargeText}>
                  {formatBloodGroup(invitation.bloodGroup)}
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
                  Request sent {new Date(invitation.createdAt).toLocaleDateString()}
                </AppText>
              </View>
            </View>

            {/* Message */}
            {invitation.message && (
              <View style={styles.messageSection}>
                <AppText style={styles.messageLabel}>Message</AppText>
                <AppText style={styles.messageText}>"{invitation.message}"</AppText>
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
              with the hospital's blood bank staff before donating.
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
          )}

          {/* Declined state */}
          {state === 'declined' && (
            <View style={styles.declinedCard}>
              <AppText style={styles.declinedTitle}>Decline request?</AppText>
              <AppText style={styles.declinedSubtitle}>
                We'll let {invitation.requesterName || 'the requester'} know you're unavailable — no reason is shared unless you add one.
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
    gap: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  expiresText: {
    fontSize: 12,
    color: colors.textSecondary,
    paddingRight: 12,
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
  requestCard: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    paddingHorizontal: 16,
    backgroundColor: '#FDECEE',
    gap: 14,
  },
  bloodGroupBadgeLarge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeLargeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 20,
    color: '#fff',
  },
  requestHeaderContent: {
    flex: 1,
    gap: 2,
  },
  requestTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.navy,
  },
  requestUrgency: {
    fontSize: 13,
    color: '#8E1824',
  },
  urgentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#fff',
  },
  urgentBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#D97706',
  },
  listItem: {
    flexDirection: 'row',
    padding: 14,
    paddingHorizontal: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemContent: {
    flex: 1,
    gap: 2,
  },
  listItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  listItemSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  messageSection: {
    padding: 14,
    paddingHorizontal: 16,
    gap: 4,
  },
  messageLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#1F2937',
  },
  note: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#64748B',
  },
  actionsContainer: {
    gap: 10,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#2E9D65',
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  privacyNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  acceptedCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F3FAF6',
    borderWidth: 1,
    borderColor: '#BFE3CF',
    gap: 12,
  },
  acceptedRow: {
    flexDirection: 'row',
    gap: 12,
  },
  successIcon: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: '#BFE3CF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptedContent: {
    flex: 1,
    gap: 2,
  },
  acceptedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  acceptedSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  openChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  openChatButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  declinedCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  declinedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  declinedSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  pillText: {
    fontSize: 14,
    color: colors.navy,
  },
  pillTextSelected: {
    color: colors.surface,
  },
  undoButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D62839',
  },
  askedCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  askedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  input: {
    minHeight: 52,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 15,
    color: colors.navy,
  },
  secondaryButtonSmall: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonSmall: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonSmallText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 15,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.navy,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  declineConfirmButton: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineConfirmButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
});
