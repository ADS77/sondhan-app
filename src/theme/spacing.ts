/**
 * 8-point spacing scale. Margins, padding, and gaps must use these tokens
 * instead of one-off values.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
} as const;

export type SpacingToken = keyof typeof spacing;
