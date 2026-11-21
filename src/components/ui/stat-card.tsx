import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

import { colors, radii, shadows, spacing } from '@/theme';

import { AppText } from './app-text';

type Trend = 'up' | 'down' | 'neutral';

type StatCardProps = {
  /** Primary value to display (number or string) */
  value: string | number;

  /** Label describing the statistic */
  label: string;

  /** Optional icon to display above the value */
  icon?: ReactNode;

  /** Optional trend indicator */
  trend?: Trend;

  /** Optional trend value text (e.g., "+12%", "↑ 3") */
  trendValue?: string;

  /** Callback when card is pressed (makes card interactive) */
  onPress?: () => void;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Stat card component for displaying key metrics and statistics.
 *
 * Used in dashboard and activity screens to show donation counts,
 * impact metrics, pending actions, etc.
 *
 * @example
 * <StatCard
 *   value="5"
 *   label="Total donations"
 *   icon={<Icon name="droplet" />}
 *   trend="up"
 *   trendValue="+2"
 * />
 *
 * @example
 * <StatCard
 *   value="12"
 *   label="Lives saved"
 *   onPress={() => navigation.navigate('DonationHistory')}
 * />
 */
export function StatCard({
  value,
  label,
  icon,
  trend,
  trendValue,
  onPress,
  style,
}: StatCardProps) {
  const isInteractive = !!onPress;

  const content = (
    <View style={[styles.container, style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}

      <AppText style={styles.value} numeric>
        {value}
      </AppText>

      <AppText variant="bodySmall" color="textSecondary" style={styles.label}>
        {label}
      </AppText>

      {trend && trendValue && (
        <View style={[styles.trendContainer, getTrendStyle(trend)]}>
          <AppText style={[styles.trendText, getTrendTextStyle(trend)]}>{trendValue}</AppText>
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
        accessibilityLabel={`${label}: ${value}`}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

function getTrendStyle(trend: Trend): ViewStyle {
  switch (trend) {
    case 'up':
      return { backgroundColor: colors.successLight };
    case 'down':
      return { backgroundColor: colors.errorLight };
    case 'neutral':
      return { backgroundColor: colors.background };
  }
}

function getTrendTextStyle(trend: Trend) {
  switch (trend) {
    case 'up':
      return { color: colors.successDark };
    case 'down':
      return { color: colors.errorDark };
    case 'neutral':
      return { color: colors.textSecondary };
  }
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.base,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  iconContainer: {
    marginBottom: spacing.xs,
  },
  value: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    fontFamily: 'Manrope_800ExtraBold',
    color: colors.textPrimary,
  },
  label: {
    textAlign: 'center',
  },
  trendContainer: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: radii.sm,
    marginTop: spacing.xs,
  },
  trendText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
});
