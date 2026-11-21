import { radii } from './radii';
import { spacing } from './spacing';

/**
 * Component-level dimensions derived from the spacing/radii scales.
 * Screens must use these instead of hardcoding component sizes.
 */
export const components = {
  screen: {
    horizontalPadding: spacing.lg,
  },
  button: {
    height: 52,
    radius: radii.md,
    horizontalPadding: spacing.xl,
    minTouchTarget: 44,
  },
  input: {
    height: 52,
    radius: radii.md,
    borderWidth: 1,
    horizontalPadding: spacing.base,
  },
  card: {
    radius: radii.lg,
    padding: spacing.base,
    borderWidth: 1,
  },
  badge: {
    radius: radii.full,
    horizontalPadding: spacing.sm,
    verticalPadding: spacing.xs,
  },
  icon: {
    inline: 16,
    default: 20,
    navigation: 24,
    feature: 32,
  },
  formFieldGap: spacing.base,
  cardGap: spacing.base,
  sectionGap: spacing.xl,
} as const;
