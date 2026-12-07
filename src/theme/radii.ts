/**
 * Corner radii from the design system.
 *
 * Usage:
 * - xs: Small chips, tags, inline badges
 * - sm: Buttons, inputs, small cards
 * - md: Standard cards, modals
 * - lg: Large cards, bottom sheets
 * - xl: Feature cards, hero sections
 * - full: Circular elements (avatars, FABs, pills)
 */
export const radii = {
  /** 6px - Small chips and tags */
  xs: 6,
  /** 8px - Buttons, inputs */
  sm: 8,
  /** 12px - Standard cards */
  md: 12,
  /** 14px - Form inputs, action buttons (matches design system) */
  input: 14,
  /** 16px - Large cards, sections */
  lg: 16,
  /** 20px - Bottom sheets, modals */
  xl: 20,
  /** 999px - Circular elements */
  full: 999,
} as const;

export type RadiusToken = keyof typeof radii;
