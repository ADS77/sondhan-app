import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { chatHref } from '@/features/chat/request-chats';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 24 Completion Submitted Screen
 * Design reference: CompletionSubmitted.dc.html
 *
 * Success screen after donor submits donation completion, showing awaiting confirmation status.
 */

export default function CompletionSubmittedScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { requestId } = useLocalSearchParams<{ requestId?: string }>();
  const firstName = useSessionStore((s) => s.profile?.firstName);
  const { data: request } = useBloodRequestDetail(requestId);
  const submittedAt = request?.timeline.completionRequestedAt;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={() => router.push('/(home)' as any)}
          style={styles.closeButton}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M18 6 6 18M6 6l12 12" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Success icon and message */}
          <View style={styles.heroSection}>
            <View style={styles.iconContainer}>
              <Svg width={48} height={48} viewBox="0 0 48 48">
                <Path
                  d="M24 3C24 3 8 20 8 30.5a16 16 0 0 0 32 0C40 20 24 3 24 3z"
                  fill="#D62839"
                />
                <Path
                  d="M24 39s-7-4-7-9a3.6 3.6 0 0 1 7-1.4A3.6 3.6 0 0 1 31 30c0 5-7 9-7 9z"
                  fill="#fff"
                />
              </Svg>
            </View>
            <AppText style={styles.heroTitle}>{firstName ? `Thank you, ${firstName}` : 'Thank you'}</AppText>
            <AppText style={styles.heroDescription}>
              Your donation has been submitted. {request?.requester.name || 'The requester'} has been asked to confirm it.
            </AppText>
          </View>

          {/* Status card */}
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <AppText style={styles.statusTitle}>Completion status</AppText>
              <View style={styles.statusBadge}>
                <AppText style={styles.statusBadgeText}>Awaiting confirmation</AppText>
              </View>
            </View>

            {/* Timeline */}
            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.timelineDotCompleted]}>
                  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>Submitted by donor</AppText>
                  {submittedAt && (
                    <AppText style={styles.timelineSubtitle}>{new Date(submittedAt).toLocaleString()}</AppText>
                  )}
                </View>
              </View>

              <View style={[styles.timelineItem, styles.timelineItemActive]}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>Awaiting requester confirmation</AppText>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={[styles.timelineTitle, styles.timelineTitleInactive]}>
                    Confirmed by requester
                  </AppText>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={[styles.timelineTitle, styles.timelineTitleInactive]}>
                    Verified · added to your history
                  </AppText>
                </View>
              </View>
            </View>
          </View>

          {/* Footer note */}
          <AppText style={styles.footerNote}>
            &quot;Verified&quot; means both of you confirmed it on Sondhan. It is not a medical record.
          </AppText>

          <View style={{ flex: 1 }} />

          {/* Action buttons */}
          <View style={styles.actions}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => router.push('/(activity)/donation-history' as any)}
              accessibilityRole="button"
            >
              <AppText style={styles.primaryButtonText}>View donation history</AppText>
            </Pressable>
            {requestId && (
              <Pressable
                style={styles.secondaryButton}
                onPress={() => router.replace(chatHref(requestId) as any)}
                accessibilityRole="button"
              >
                <AppText style={styles.secondaryButtonText}>Back to chat</AppText>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 18,
  },
  heroSection: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontFamily: 'Manrope_800ExtraBold',
    color: colors.navy,
    letterSpacing: -0.01 * 28,
  },
  heroDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: 'center',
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
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FEF3E6',
  },
  statusBadgeText: {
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
  timelineItemActive: {
    // Current step styling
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
  footerNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  actions: {
    gap: 12,
  },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  secondaryButton: {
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
});
