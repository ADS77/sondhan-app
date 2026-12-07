/**
 * Color tokens — the single source of truth for color in the app.
 * Never hardcode a color outside this file.
 *
 * Updated to match Sondhan_Mobile_UI design system exactly.
 */
export const colors = {
  // Primary (Blood Red - main brand color)
  primary: '#D62839',
  primaryDark: '#B01E2E',
  primaryLight: '#FDECEE',
  primarySurface: '#FFF5F5',
  primaryMuted: '#F3B5BC',

  // Secondary (Navy - trustworthy, calm)
  navy: '#172B4D',
  navyLight: '#2C3E5F',
  navyDark: '#0D1B2E',

  // Accent (Coral - decorative only)
  accentCoral: '#FF6B6B',
  accentCoralLight: '#FFB3B3',

  // Neutrals
  background: '#F8FAFC',
  surface: '#FFFFFF',
  textPrimary: '#1F2937',
  textSecondary: '#64748B',
  textMuted: '#9CA3AF',
  textDisabled: '#D1D5DB',
  border: '#E5E7EB',
  borderStrong: '#D1D5DB',

  // Semantic
  success: '#2E9D65',
  successLight: '#E6F5ED',
  successSurface: '#F3FAF6',
  successMuted: '#BFE3CF',
  successDark: '#1E7A4C',
  warning: '#F4A623',
  warningLight: '#FFF7E6',
  warningDark: '#D68910',
  error: '#DC2626',
  errorLight: '#FEECEC',
  errorDark: '#B91C1C',
  info: '#2563EB',
  infoLight: '#EAF2FF',
  infoDark: '#1E40AF',

  // Status colors (for badges and indicators)
  urgent: '#D62839',
  active: '#172B4D',
  completed: '#2E9D65',
  pending: '#64748B',
  cancelled: '#9CA3AF',

  // Functional utilities
  /** Text/icons placed on a primary or otherwise saturated surface. */
  textInverse: '#FFFFFF',
  /** Modal and scrim backdrop. */
  overlay: 'rgba(23, 43, 77, 0.5)',
  overlayLight: 'rgba(23, 43, 77, 0.3)',
  transparent: 'transparent',

  // Blood group badge backgrounds (subtle tints)
  bloodGroupBg: '#FDECEE',
  bloodGroupText: '#B01E2E',
} as const;

export type ColorToken = keyof typeof colors;
