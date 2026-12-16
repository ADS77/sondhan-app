import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { getRequestPlace } from '@/features/requests/request-details';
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

/** Get urgency-specific messaging */
function getUrgencyInfo(urgency: string) {
  switch (urgency) {
    case 'CRITICAL':
      return {
        title: 'Emergency request is live',
        description: 'We&apos;re alerting nearby donors every 15 minutes. Most critical requests get a response within an hour.',
        notifyText: 'Auto-notifying donors',
        showFindDonors: true,
      };
    case 'URGENT':
      return {
        title: 'Urgent request is live',
        description: 'We&apos;ll alert nearby donors every hour. You can also invite specific donors for faster response.',
        notifyText: 'Auto-notifying donors',
        showFindDonors: true,
      };
    default: // ROUTINE
      return {
        title: 'Request is live',
        description: 'Your request is visible to donors. For faster results, invite matching donors directly.',
        notifyText: 'Waiting for invitations',
        showFindDonors: true,
      };
  }
}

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

  // Get urgency-specific messaging
  const urgencyInfo = getUrgencyInfo(request?.urgency ?? 'ROUTINE');
  const isRoutine = request?.urgency === 'ROUTINE';

  // Navigate to find donors with request context
  const handleFindDonors = () => {
    if (!request) return;
    router.push({
      pathname: '/(donors)/search-results',
      params: {
        requestId: request.id,
        bloodGroup: request.bloodGroup,
        latitude: request.location.latitude.toString(),
        longitude: request.location.longitude.toString(),
        radiusKm: '25',
        units: request.requiredQuantity.toString(),
        locationName: request.location.city,
      },
    } as any);
  };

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
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Success icon */}
        <View style={styles.successIconOuter}>
          <View style={styles.successIconInner}>
            <Svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6}>
              <Path d="M5 12l5 5L20 7" />
            </Svg>
          </View>
        </View>

        {/* Title and description */}
        <AppText style={styles.title}>{urgencyInfo.title}</AppText>
        <AppText style={styles.description}>{urgencyInfo.description}</AppText>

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
                  {request.requiredQuantity} {request.requiredQuantity === 1 ? 'unit' : 'units'} · {getRequestPlace(request)}
                </AppText>
                <AppText style={styles.detailsSubtitle}>{locationDisplay} · {formattedTime}</AppText>
              </View>
            </View>

            {/* Status and notification count */}
            <View style={styles.summaryRow}>
              <View style={[styles.statusBadge, !isRoutine && styles.statusBadgeActive]}>
                <AppText style={[styles.statusBadgeText, !isRoutine && styles.statusBadgeTextActive]}>
                  {STATUS_LABELS[request.status] || request.status}
                </AppText>
              </View>
              <View style={styles.notificationCount}>
                <Svg
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={isRoutine ? colors.textSecondary : colors.primary}
                  strokeWidth={1.8}
                >
                  <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
                </Svg>
                <AppText style={[styles.notificationText, !isRoutine && styles.notificationTextActive]}>
                  {urgencyInfo.notifyText}
                </AppText>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.summaryCard}>
            <AppText style={styles.summaryLabel}>Request created successfully</AppText>
          </View>
        )}

        {/* What happens next - info box */}
        {request && (
          <View style={styles.infoBox}>
            <View style={styles.infoIconContainer}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth={1.8}>
                <Circle cx="12" cy="12" r="10" />
                <Path d="M12 16v-4M12 8h.01" />
              </Svg>
            </View>
            <View style={styles.infoContent}>
              <AppText style={styles.infoTitle}>What happens next?</AppText>
              {!isRoutine ? (
                <AppText style={styles.infoText}>
                  • We&apos;ll automatically alert nearby {formatBloodGroup(request.bloodGroup)} donors{'\n'}
                  • You&apos;ll get a notification when someone responds{'\n'}
                  • Chat opens automatically when a donor accepts
                </AppText>
              ) : (
                <AppText style={styles.infoText}>
                  • Your request is visible to donors searching nearby{'\n'}
                  • Invite donors directly for faster response{'\n'}
                  • You&apos;ll get a notification when someone responds
                </AppText>
              )}
            </View>
          </View>
        )}

        {/* Action buttons - For ROUTINE, prioritize finding donors */}
        <View style={styles.actions}>
          {isRoutine ? (
            <>
              <Pressable
                style={styles.primaryButton}
                onPress={handleFindDonors}
                accessibilityRole="button"
                disabled={!request}
              >
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                  <Circle cx="11" cy="11" r="8" />
                  <Path d="m21 21-4.35-4.35" />
                </Svg>
                <AppText style={styles.primaryButtonText}>Find &amp; Invite Donors</AppText>
              </Pressable>
              <Pressable
                style={styles.secondaryButton}
                onPress={() => router.push(`/(requests)/${params.requestId}` as any)}
                accessibilityRole="button"
                disabled={!params.requestId}
              >
                <AppText style={styles.secondaryButtonText}>Track request</AppText>
              </Pressable>
            </>
          ) : (
            <>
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
                onPress={handleFindDonors}
                accessibilityRole="button"
                disabled={!request}
              >
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Circle cx="11" cy="11" r="8" />
                  <Path d="m21 21-4.35-4.35" />
                </Svg>
                <AppText style={styles.secondaryButtonText}>Also invite specific donors</AppText>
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
  content: {
    flexGrow: 1,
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
    color: colors.textSecondary,
  },
  notificationTextActive: {
    color: colors.primary,
    fontWeight: '500',
  },
  statusBadgeActive: {
    backgroundColor: colors.primaryLight,
  },
  statusBadgeTextActive: {
    color: colors.primary,
  },
  infoBox: {
    width: '100%',
    flexDirection: 'row',
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#F0F7FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 12,
  },
  infoIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
    gap: 6,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#1E40AF',
  },
  actions: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  secondaryButton: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
});
