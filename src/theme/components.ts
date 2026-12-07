import { radii } from './radii';
import { spacing } from './spacing';

/**
 * Component-level dimensions derived from the spacing/radii scales.
 * Screens must use these instead of hardcoding component sizes.
 *
 * All values should reference spacing/radii tokens where applicable
 * to maintain consistency across the design system.
 */
export const components = {
  /** Screen-level layout tokens */
  screen: {
    horizontalPadding: spacing.lg,
    contentGap: spacing['base+'],
    sectionGap: spacing.xl,
  },

  /** Header component tokens */
  header: {
    height: 56,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    titleSize: 18,
  },

  /** Button component tokens */
  button: {
    height: 52,
    heightSmall: 40,
    heightLarge: 56,
    radius: radii.input,
    horizontalPadding: spacing.xl,
    minTouchTarget: 44,
    gap: spacing.sm,
  },

  /** IconButton (circular) tokens */
  iconButton: {
    default: 36,
    size: 44,
    sizeSmall: 36,
    sizeLarge: 52,
    radius: radii.full,
  },

  /** Input/TextInput tokens */
  input: {
    height: 52,
    radius: radii.input,
    borderWidth: 1,
    borderWidthFocused: 1.5,
    horizontalPadding: spacing['md+'],
    gap: spacing['xs+'],
  },

  /** Select/Picker trigger tokens */
  select: {
    height: 52,
    radius: radii.input,
    borderWidth: 1.5,
    horizontalPadding: spacing['md+'],
  },

  /** Card component tokens */
  card: {
    radius: radii.lg,
    padding: spacing.base,
    paddingLarge: spacing.lg,
    borderWidth: 1,
    gap: spacing.md,
  },

  /** Badge/Chip tokens */
  badge: {
    radius: radii.full,
    radiusSquare: radii.xs,
    horizontalPadding: spacing.sm,
    verticalPadding: spacing.xs,
    height: 24,
    heightSmall: 20,
  },

  /** Status badge tokens */
  statusBadge: {
    radius: radii.xs,
    horizontalPadding: spacing['sm+'],
    verticalPadding: spacing.xs,
  },

  /** Avatar tokens */
  avatar: {
    sizeSmall: 44,
    sizeDefault: 56,
    sizeLarge: 80,
    radius: radii.full,
  },

  /** Modal/Bottom sheet tokens */
  modal: {
    radius: radii.xl,
    padding: spacing.lg,
    headerPadding: spacing.base,
    backdropOpacity: 0.5,
  },

  /** List item tokens */
  listItem: {
    minHeight: 56,
    padding: spacing.base,
    gap: spacing.md,
  },

  /** Tab/Segment tokens */
  segment: {
    height: 40,
    radius: radii.sm,
    containerRadius: radii.md,
    padding: spacing.xs,
    gap: spacing.xs,
  },

  /** FAB (Floating Action Button) tokens */
  fab: {
    size: 56,
    radius: radii.full,
    offset: spacing.lg,
  },

  /** Icon sizes */
  icon: {
    xs: 12,
    sm: 16,
    default: 20,
    md: 24,
    lg: 32,
    xl: 48,
  },

  /** Layout gaps */
  gap: {
    formField: spacing.base,
    card: spacing.base,
    section: spacing.xl,
    listItem: spacing.md,
    inline: spacing.sm,
  },

  /** Border widths */
  border: {
    thin: 1,
    default: 1,
    thick: 1.5,
    focus: 2,
  },

  /** Touch targets (accessibility) */
  touchTarget: {
    min: 44,
    comfortable: 48,
    large: 56,
  },
} as const;

/** Type for component token paths */
export type ComponentToken = typeof components;
