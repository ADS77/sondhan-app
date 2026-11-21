import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import type { BloodGroup } from '@/types/domain';
import { colors, radii, shadows, spacing } from '@/theme';

import { AppText } from './app-text';
import { BloodGroupBadge } from './blood-group-badge';
import { StatusBadge, type StatusBadgeTone } from './status-badge';

type RequestStatus = 'active' | 'fulfilled' | 'cancelled' | 'expired';

type RequestCardData = {
  /** Unique request identifier */
  id: string;

  /** Blood group needed */
  bloodGroup: BloodGroup;

  /** Number of units needed */
  units: number;

  /** Hospital or location name */
  hospital: string;

  /** City or area */
  location?: string;

  /** Distance from user (in km) */
  distance?: number;

  /** Request status */
  status: RequestStatus;

  /** Urgency indicator */
  urgent?: boolean;

  /** Required by time */
  requiredBy?: string;

  /** Number of responses received */
  responseCount?: number;
};

type RequestCardProps = {
  /** Request data to display */
  request: RequestCardData;

  /** Callback when card is pressed */
  onPress?: () => void;

  /** Whether to show compact version (less details) */
  compact?: boolean;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Request card component for displaying blood donation requests.
 *
 * Shows all essential information about a blood request in a card format:
 * - Blood group and units needed
 * - Hospital/location information
 * - Status and urgency indicators
 * - Distance from user
 * - Required by time
 *
 * Used in My Requests list, Active Requests feed, Search Results, etc.
 *
 * @example
 * <RequestCard
 *   request={request}
 *   onPress={() => navigation.navigate('RequestDetails', { id: request.id })}
 * />
 */
export function RequestCard({ request, onPress, compact = false, style }: RequestCardProps) {
  const isInteractive = !!onPress;
  const statusTone = getStatusTone(request.status, request.urgent);

  const content = (
    <View style={[styles.container, style]}>
      {/* Header row: Blood group, hospital, status */}
      <View style={styles.headerRow}>
        <BloodGroupBadge bloodGroup={request.bloodGroup} size="default" />

        <View style={styles.headerInfo}>
          <AppText variant="h3" numberOfLines={1}>
            {request.units} {request.units === 1 ? 'unit' : 'units'} · {request.hospital}
          </AppText>

          {request.location && (
            <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
              {request.location}
              {request.distance !== undefined && ` · ${request.distance.toFixed(1)} km`}
            </AppText>
          )}
        </View>

        <StatusBadge
          label={request.urgent ? 'Urgent' : getStatusLabel(request.status)}
          tone={statusTone}
        />
      </View>

      {/* Footer row: Required by time and responses (if not compact) */}
      {!compact && (
        <View style={styles.footerRow}>
          {request.requiredBy && (
            <View style={styles.footerItem}>
              <AppText variant="bodySmall" color="textSecondary">
                Required by: {request.requiredBy}
              </AppText>
            </View>
          )}

          {request.responseCount !== undefined && request.responseCount > 0 && (
            <View style={styles.footerItem}>
              <AppText variant="bodySmall" color="textPrimary" style={styles.responseCount}>
                {request.responseCount} {request.responseCount === 1 ? 'response' : 'responses'}
              </AppText>
            </View>
          )}
        </View>
      )}
    </View>
  );

  if (isInteractive) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Blood request: ${request.units} units ${request.bloodGroup} at ${request.hospital}`}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

function getStatusLabel(status: RequestStatus): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'fulfilled':
      return 'Fulfilled';
    case 'cancelled':
      return 'Cancelled';
    case 'expired':
      return 'Expired';
  }
}

function getStatusTone(status: RequestStatus, urgent?: boolean): StatusBadgeTone {
  if (urgent) {
    return 'error';
  }

  switch (status) {
    case 'active':
      return 'info';
    case 'fulfilled':
      return 'success';
    case 'cancelled':
    case 'expired':
      return 'neutral';
  }
}

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
  },
  pressed: {
    opacity: 0.7,
  },
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.base,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headerInfo: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  footerItem: {
    flex: 1,
  },
  responseCount: {
    fontWeight: '600',
  },
});
