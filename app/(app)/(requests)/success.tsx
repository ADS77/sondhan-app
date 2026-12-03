import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors } from '@/theme';

/**
 * 14 Request Success Screen
 * Design reference: RequestSuccess.dc.html
 *
 * Success confirmation screen after submitting a blood request with request details
 * and next actions.
 */

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Searching for donors',
  ACCEPTED: 'Donor found',
  PENDING_APPROVAL: 'Pending approval',
  FULFILLED: 'Fulfilled',
  DISPUTED: 'Disputed',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
};

export default function RequestSuccessScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ requestId: string }>();

  const { data: request, isLoading } = useBloodRequestDetail(params.requestId);

  // Format location display
  const locationDisplay = request
    ? [request.location.city, request.location.district].filter(Boolean).join(', ')
    : '';

  // Format request time
  const formattedTime = request
    ? new Date(request.requestTime).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';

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

      {/* Content */}
      <View style={styles.content}>
        {/* Success icon */}
        <View style={styles.successIconOuter}>
          <View style={styles.successIconInner}>
            <Svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6}>
              <Path d="M5 12l5 5L20 7" />
            </Svg>
          </View>
        </View>

        {/* Title and description */}
        <AppText style={styles.title}>Request is live</AppText>
        <AppText style={styles.description}>
          We're notifying nearby donors now. Most emergency requests get a first reply within an hour.
        </AppText>

        {/* Request summary card */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : request ? (
          <View style={styles.summaryCard}>
            {/* Request ID */}
            <View style={styles.summaryRow}>
              <AppText style={styles.summaryLabel}>Request ID</AppText>
              <AppText style={styles.requestId}>{request.id.slice(0, 12).toUpperCase()}</AppText>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Blood group and details */}
            <View style={styles.detailsRow}>
              <View style={styles.bloodGroupBadge}>
                <AppText style={styles.bloodGroupBadgeText}>{formatBloodGroup(request.bloodGroup)}</AppText>
              </View>
              <View style={styles.detailsContent}>
                <AppText style={styles.detailsTitle}>
                  {request.requiredQuantity} {request.requiredQuantity === 1 ? 'unit' : 'units'} · {request.location.address || locationDisplay}
                </AppText>
                <AppText style={styles.detailsSubtitle}>{locationDisplay} · {formattedTime}</AppText>
              </View>
            </View>

            {/* Status and notification count */}
            <View style={styles.summaryRow}>
              <View style={styles.statusBadge}>
                <AppText style={styles.statusBadgeText}>{STATUS_LABELS[request.status] || request.status}</AppText>
              </View>
              <View style={styles.notificationCount}>
                <Svg
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={colors.primary}
                  strokeWidth={1.8}
                >
                  <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
                </Svg>
                <AppText style={styles.notificationText}>Notifying donors</AppText>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.summaryCard}>
            <AppText style={styles.summaryLabel}>Request created successfully</AppText>
          </View>
        )}

        <View style={{ flex: 1 }} />

        {/* Action buttons */}
        <View style={styles.actions}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push(`/(requests)/${params.requestId}` as any)}
            accessibilityRole="button"
            disabled={!params.requestId}
          >
            <AppText style={styles.primaryButtonText}>Track request</AppText>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push('/(donors)' as any)}
            accessibilityRole="button"
          >
            <AppText style={styles.secondaryButtonText}>Also invite specific donors</AppText>
          </Pressable>
        </View>
      </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
    alignItems: 'center',
    gap: 16,
  },
  successIconOuter: {
    width: 112,
    height: 112,
    borderRadius: 999,
    backgroundColor: '#E6F5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIconInner: {
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: '#2E9D65',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 26,
    lineHeight: 32,
    color: colors.navy,
    letterSpacing: -0.01 * 26,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  loadingContainer: {
    width: '100%',
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  requestId: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.navy,
    letterSpacing: 0.02 * 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bloodGroupBadge: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 16,
    color: colors.surface,
  },
  detailsContent: {
    flex: 1,
    gap: 2,
  },
  detailsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  detailsSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#E8EBF0',
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.navy,
  },
  notificationCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  notificationNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
  },
  notificationText: {
    fontSize: 13,
    color: '#1F2937',
  },
  actions: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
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
