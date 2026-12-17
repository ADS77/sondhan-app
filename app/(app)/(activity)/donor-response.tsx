import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import { AppText, ErrorState, FormError, LoadingState } from '@/components/ui';
import {
  useAnswerQuestion,
  useInvitationDetail,
  useWithdrawInvitation,
} from '@/features/invitations/use-invitations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { ReportBlockLink } from '@/features/safety/report-block-link';
import { colors } from '@/theme';

/**
 * 17 Donor Response Screen
 * Design reference: DonorResponse.dc.html
 *
 * Chat-like interface for communicating with a donor who responded to a blood request.
 * Now wired to real API for answering questions and withdrawing invitations.
 */

/** Backend limit for questions and answers. */
const MAX_ANSWER_LENGTH = 500;

export default function DonorResponseScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { invitationId = '' } = useLocalSearchParams<{ invitationId?: string }>();
  const [message, setMessage] = useState('');

  const { data: invitation, isLoading, refetch } = useInvitationDetail(invitationId);
  const answerMutation = useAnswerQuestion();
  const withdrawMutation = useWithdrawInvitation();

  if (isLoading) {
    return <LoadingState message="Loading the question..." />;
  }
  if (!invitation) {
    return (
      <ErrorState
        title="Question unavailable"
        description="Could not load this donor's question. Please try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const question = invitation.latestQuestion;
  const answer = question?.answer;
  const isPending = invitation.status === 'PENDING';
  const canReply = isPending && !!question && !answer;
  const withdrawn = withdrawMutation.isSuccess || invitation.status === 'WITHDRAWN';
  const donorName = invitation.donorName || 'Donor';

  const handleQuickReply = (text: string) => {
    setMessage(text);
  };

  const handleSend = () => {
    const text = message.trim();
    if (!text || !question) return;
    answerMutation.mutate({ questionId: question.id, answer: text }, { onSuccess: () => setMessage('') });
  };

  const handleWithdraw = () =>
    withdrawMutation.mutate({ requestId: invitation.requestId, donorId: invitation.donorId });

  const actionError = answerMutation.error ?? withdrawMutation.error;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Donor response</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Donor card */}
          <View style={styles.donorCard}>
            <View style={styles.avatarAnonymous}>
              <AppText style={styles.avatarText}>{donorName.slice(0, 2).toUpperCase()}</AppText>
            </View>
            <View style={styles.donorContent}>
              <AppText style={styles.donorName}>{donorName}</AppText>
              <View style={styles.donorBadges}>
                {canReply && (
                  <View style={styles.warningBadge}>
                    <AppText style={styles.warningBadgeText}>Asked a question</AppText>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Request reference */}
          <AppText style={styles.requestRef}>
            For your {formatBloodGroup(invitation.bloodGroup) ?? 'blood'} request
            {invitation.hospitalName ? ` · ${invitation.hospitalName}` : ''}
          </AppText>

          {/* Messages */}
          <View style={styles.messagesContainer}>
            {/* System message */}
            <View style={styles.systemMessage}>
              <AppText style={styles.systemMessageText}>
                Contact details stay hidden until the donor accepts
              </AppText>
            </View>

            {/* Incoming message - the question */}
            <View style={styles.bubbleIn}>
              <AppText style={styles.bubbleText}>
                {question?.question || `${donorName} has not asked anything yet.`}
              </AppText>
            </View>

            {/* Outgoing message (shown after reply) */}
            {answer && (
              <>
                <View style={styles.bubbleOut}>
                  <AppText style={styles.bubbleTextOut}>{answer}</AppText>
                </View>
                <AppText style={styles.timestampOut}>Sent</AppText>

                {isPending && (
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
                      <Path d="M12 7v5l3 2" />
                    </Svg>
                    <AppText style={styles.noteText}>
                      Waiting for {donorName} to accept or decline. We&apos;ll notify you.
                    </AppText>
                  </View>
                )}
              </>
            )}
          </View>

          <View style={{ flex: 1 }} />

          {actionError && <FormError message={toApiError(actionError).message} />}

          {/* Quick reply pills (shown before reply) */}
          {canReply && (
            <View style={styles.quickReplyContainer}>
              <View style={styles.pillsRow}>
                <Pressable
                  style={styles.pill}
                  onPress={() => handleQuickReply('Here is the hospital location.')}
                  accessibilityRole="button"
                >
                  <AppText style={styles.pillText}>Here is the hospital location.</AppText>
                </Pressable>
                <Pressable
                  style={styles.pill}
                  onPress={() => handleQuickReply('Parking is available.')}
                  accessibilityRole="button"
                >
                  <AppText style={styles.pillText}>Parking is available.</AppText>
                </Pressable>
              </View>

              {/* Input area */}
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  placeholder="Reply to the donor…"
                  placeholderTextColor="#64748B"
                  value={message}
                  onChangeText={setMessage}
                  maxLength={MAX_ANSWER_LENGTH}
                  multiline
                />
                <Pressable
                  style={[styles.sendButton, answerMutation.isPending && styles.sendButtonDisabled]}
                  onPress={handleSend}
                  disabled={answerMutation.isPending || !message.trim()}
                  accessibilityRole="button"
                  accessibilityLabel="Send reply"
                >
                  {answerMutation.isPending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                      <Path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
                    </Svg>
                  )}
                </Pressable>
              </View>
            </View>
          )}

          {/* Bottom action buttons */}
          {isPending && !withdrawn && (
            <View style={styles.bottomActions}>
              <Pressable
                style={[styles.bottomButton, withdrawMutation.isPending && styles.bottomButtonDisabled]}
                onPress={handleWithdraw}
                disabled={withdrawMutation.isPending}
                accessibilityRole="button"
              >
                {withdrawMutation.isPending ? (
                  <ActivityIndicator size="small" color="#64748B" />
                ) : (
                  <AppText style={styles.bottomButtonText}>Withdraw request for this donor</AppText>
                )}
              </Pressable>
            </View>
          )}
          {withdrawn && (
            <View style={styles.withdrawnNote}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
                <Circle cx="12" cy="12" r="9" />
                <Path d="M12 8v5M12 16h.01" />
              </Svg>
              <AppText style={styles.withdrawnNoteText}>
                Invitation withdrawn. {donorName} will no longer be able to respond.
              </AppText>
            </View>
          )}

          <ReportBlockLink userId={invitation.donorId} userName={donorName} />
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
    paddingBottom: 24,
    gap: 16,
  },
  donorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  avatarAnonymous: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.surface,
  },
  donorContent: {
    flex: 1,
    gap: 4,
  },
  donorName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  donorBadges: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  warningBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FEF3E6',
  },
  warningBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#D97706',
  },
  requestRef: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  messagesContainer: {
    gap: 10,
  },
  systemMessage: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'center',
  },
  systemMessageText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  bubbleIn: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    padding: 14,
    maxWidth: '80%',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleOut: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    borderTopRightRadius: 4,
    padding: 14,
    maxWidth: '80%',
    alignSelf: 'flex-end',
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.navy,
  },
  bubbleTextOut: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.surface,
  },
  timestampOut: {
    fontSize: 12,
    color: colors.textSecondary,
    alignSelf: 'flex-end',
    marginRight: 4,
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
  quickReplyContainer: {
    gap: 10,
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillText: {
    fontSize: 14,
    color: colors.navy,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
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
  sendButton: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  bottomButton: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  bottomButtonDisabled: {
    opacity: 0.5,
  },
  withdrawnNote: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: colors.border,
  },
  withdrawnNoteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
});
