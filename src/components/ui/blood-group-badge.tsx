import { StyleSheet, View, type ViewStyle } from 'react-native';

import type { BloodGroup } from '@/types/domain';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

type Size = 'sm' | 'default' | 'lg';

type BloodGroupBadgeProps = {
  /**
   * Blood group to display (e.g., 'A_POSITIVE', 'O_NEGATIVE').
   * If null or undefined, renders nothing.
   */
  bloodGroup: BloodGroup | null | undefined;

  /** Size variant of the badge */
  size?: Size;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Blood group badge component displaying blood type in a colored pill.
 *
 * Used throughout the app to show donor/requester blood types with consistent styling.
 *
 * @example
 * <BloodGroupBadge bloodGroup="A_POSITIVE" size="default" />
 * <BloodGroupBadge bloodGroup="O_NEGATIVE" size="lg" />
 */
export function BloodGroupBadge({ bloodGroup, size = 'default', style }: BloodGroupBadgeProps) {
  if (!bloodGroup) {
    return null;
  }

  const formattedBloodGroup = formatBloodGroup(bloodGroup);
  const sizeStyle = sizeStyles[size];

  return (
    <View style={[styles.container, sizeStyle.container, style]}>
      <AppText style={[styles.text, sizeStyle.text]}>{formattedBloodGroup}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bloodGroupBg,
    borderRadius: radii.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: colors.bloodGroupText,
    fontWeight: '700',
  },
});

const sizeStyles = {
  sm: StyleSheet.create({
    container: {
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xs / 2,
      minWidth: 28,
      height: 20,
    },
    text: {
      fontSize: 11,
      lineHeight: 14,
    },
  }),
  default: StyleSheet.create({
    container: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      minWidth: 40,
      height: 28,
    },
    text: {
      fontSize: 13,
      lineHeight: 16,
    },
  }),
  lg: StyleSheet.create({
    container: {
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      minWidth: 56,
      height: 40,
    },
    text: {
      fontSize: 16,
      lineHeight: 20,
    },
  }),
};
