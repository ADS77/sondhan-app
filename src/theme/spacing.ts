/**
 * Spacing scale based on 4px increments.
 *
 * Usage:
 * - xs (4px): Tight gaps within components
 * - sm (8px): Small gaps, icon spacing
 * - md (12px): Medium gaps, list item spacing
 * - base (16px): Default padding, standard gaps
 * - lg (20px): Section padding, screen margins
 * - xl (24px): Large section gaps
 * - xxl (32px): Major section separation
 * - xxxl (40px): Hero spacing
 * - huge (48px): Maximum spacing
 */
export const spacing = {
  /** 0px - No spacing */
  none: 0,
  /** 2px - Micro spacing (badge padding) */
  xxs: 2,
  /** 4px - Tight gaps */
  xs: 4,
  /** 6px - Small component gaps */
  'xs+': 6,
  /** 8px - Standard small gaps */
  sm: 8,
  /** 10px - Slightly larger small gaps */
  'sm+': 10,
  /** 12px - Medium gaps */
  md: 12,
  /** 14px - Medium-large gaps */
  'md+': 14,
  /** 16px - Base/default spacing */
  base: 16,
  /** 18px - Slightly larger base */
  'base+': 18,
  /** 20px - Large spacing, screen padding */
  lg: 20,
  /** 24px - Extra large spacing */
  xl: 24,
  /** 32px - Section separation */
  xxl: 32,
  /** 40px - Major sections */
  xxxl: 40,
  /** 48px - Maximum spacing */
  huge: 48,
} as const;

export type SpacingToken = keyof typeof spacing;
