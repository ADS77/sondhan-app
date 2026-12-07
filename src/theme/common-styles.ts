import { StyleSheet } from 'react-native';

import { colors } from './colors';
import { components } from './components';
import { radii } from './radii';
import { shadows } from './shadows';
import { spacing } from './spacing';
import { typography } from './typography';

/**
 * Common, reusable style patterns that appear frequently across screens.
 *
 * Usage:
 * ```tsx
 * import { commonStyles } from '@/theme';
 *
 * <View style={commonStyles.row}>
 *   <View style={commonStyles.flex1}>...</View>
 * </View>
 * ```
 *
 * These styles are intentionally simple and composable.
 * For complex component-specific styles, create StyleSheet in the component.
 */
export const commonStyles = StyleSheet.create({
  // ============================================
  // FLEX LAYOUTS
  // ============================================

  /** flex: 1 */
  flex1: {
    flex: 1,
  },

  /** Horizontal row with centered items */
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  /** Row with space-between */
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  /** Row with flex-start */
  rowStart: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  /** Column layout */
  column: {
    flexDirection: 'column',
  },

  /** Center content both axes */
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  /** Center horizontally */
  centerH: {
    alignItems: 'center',
  },

  /** Center vertically */
  centerV: {
    justifyContent: 'center',
  },

  /** Align items to start */
  alignStart: {
    alignItems: 'flex-start',
  },

  /** Align items to end */
  alignEnd: {
    alignItems: 'flex-end',
  },

  /** Self-stretch to fill container */
  selfStretch: {
    alignSelf: 'stretch',
  },

  // ============================================
  // GAPS (using spacing tokens)
  // ============================================

  /** gap: 4 */
  gapXs: {
    gap: spacing.xs,
  },

  /** gap: 6 */
  gapXsPlus: {
    gap: spacing['xs+'],
  },

  /** gap: 8 */
  gapSm: {
    gap: spacing.sm,
  },

  /** gap: 10 */
  gapSmPlus: {
    gap: spacing['sm+'],
  },

  /** gap: 12 */
  gapMd: {
    gap: spacing.md,
  },

  /** gap: 16 */
  gapBase: {
    gap: spacing.base,
  },

  /** gap: 18 */
  gapBasePlus: {
    gap: spacing['base+'],
  },

  /** gap: 20 */
  gapLg: {
    gap: spacing.lg,
  },

  /** gap: 24 */
  gapXl: {
    gap: spacing.xl,
  },

  // ============================================
  // PADDING
  // ============================================

  /** Standard screen padding */
  screenPadding: {
    paddingHorizontal: components.screen.horizontalPadding,
  },

  /** padding: 16 */
  pBase: {
    padding: spacing.base,
  },

  /** padding: 20 */
  pLg: {
    padding: spacing.lg,
  },

  /** paddingHorizontal: 16 */
  phBase: {
    paddingHorizontal: spacing.base,
  },

  /** paddingHorizontal: 20 */
  phLg: {
    paddingHorizontal: spacing.lg,
  },

  /** paddingVertical: 12 */
  pvMd: {
    paddingVertical: spacing.md,
  },

  /** paddingVertical: 16 */
  pvBase: {
    paddingVertical: spacing.base,
  },

  // ============================================
  // CARDS & SURFACES
  // ============================================

  /** Standard card surface */
  card: {
    backgroundColor: colors.surface,
    borderRadius: components.card.radius,
    borderWidth: components.card.borderWidth,
    borderColor: colors.border,
    padding: components.card.padding,
  },

  /** Card with shadow elevation */
  cardElevated: {
    backgroundColor: colors.surface,
    borderRadius: components.card.radius,
    padding: components.card.padding,
    ...shadows.sm,
  },

  /** Outlined card (no background) */
  cardOutlined: {
    borderRadius: components.card.radius,
    borderWidth: components.card.borderWidth,
    borderColor: colors.border,
    padding: components.card.padding,
  },

  // ============================================
  // SECTION HEADERS
  // ============================================

  /** Section header row (title + action) */
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  /** Section title text */
  sectionTitle: {
    ...typography.h2,
    color: colors.navy,
  },

  /** Section subtitle/description */
  sectionSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },

  // ============================================
  // INPUTS & FORMS
  // ============================================

  /** Standard form field container */
  fieldContainer: {
    gap: spacing['xs+'],
  },

  /** Form label */
  fieldLabel: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  /** Error message text */
  errorText: {
    ...typography.bodySmall,
    color: colors.error,
    fontWeight: '500',
  },

  /** Helper text */
  helperText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },

  // ============================================
  // BUTTONS
  // ============================================

  /** Primary button base */
  buttonPrimary: {
    height: components.button.height,
    borderRadius: components.button.radius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: components.button.horizontalPadding,
  },

  /** Secondary/outline button base */
  buttonSecondary: {
    height: components.button.height,
    borderRadius: components.button.radius,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: components.button.horizontalPadding,
  },

  /** Disabled button overlay */
  buttonDisabled: {
    opacity: 0.6,
  },

  // ============================================
  // LISTS
  // ============================================

  /** Standard list item */
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
  },

  /** List container with gap */
  list: {
    gap: spacing.md,
  },

  // ============================================
  // MODALS & OVERLAYS
  // ============================================

  /** Modal backdrop */
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },

  /** Bottom sheet container */
  bottomSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: components.modal.radius,
    borderTopRightRadius: components.modal.radius,
    paddingBottom: 34, // Safe area
  },

  /** Modal header with cancel/done */
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  // ============================================
  // DIVIDERS
  // ============================================

  /** Horizontal divider line */
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },

  /** Vertical divider */
  dividerVertical: {
    width: 1,
    backgroundColor: colors.border,
  },

  // ============================================
  // ICONS & BADGES
  // ============================================

  /** Circular icon container */
  iconCircle: {
    width: components.iconButton.size,
    height: components.iconButton.size,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /** Small circular icon */
  iconCircleSmall: {
    width: components.iconButton.sizeSmall,
    height: components.iconButton.sizeSmall,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ============================================
  // LOADING & EMPTY STATES
  // ============================================

  /** Centered loading container */
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },

  /** Empty state container */
  emptyContainer: {
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.input,
  },

  // ============================================
  // ABSOLUTE POSITIONING
  // ============================================

  /** Fill parent absolutely */
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  /** FAB position (bottom-right) */
  fabPosition: {
    position: 'absolute',
    right: components.fab.offset,
    bottom: components.fab.offset,
  },
});
