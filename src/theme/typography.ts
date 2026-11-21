import type { TextStyle } from 'react-native';

/**
 * Each weight is a separately registered font asset, so weight is expressed
 * through the family name. Do not combine these families with `fontWeight`.
 *
 * Updated to include Manrope for display/heading text (design system requirement).
 */
export const fontFamilies = {
  // Inter (body text, labels, UI elements)
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',

  // Manrope (display text, headings - design system)
  manropeSemiBold: 'Manrope_600SemiBold',
  manropeBold: 'Manrope_700Bold',
  manropeExtraBold: 'Manrope_800ExtraBold',
} as const;

export type FontFamilyToken = keyof typeof fontFamilies;

type TypeToken = Required<Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight'>>;

/**
 * Typography scale matching Sondhan_Mobile_UI design system exactly.
 *
 * Key changes:
 * - Display and H1/H2 use Manrope (bold/extra-bold) for impact
 * - Body text uses Inter for readability
 * - Font sizes and line heights match design specs precisely
 */
export const typography = {
  // Display and headings (Manrope for visual hierarchy)
  display: { fontFamily: fontFamilies.manropeExtraBold, fontSize: 30, lineHeight: 36 },
  h1: { fontFamily: fontFamilies.manropeExtraBold, fontSize: 24, lineHeight: 30 },
  h2: { fontFamily: fontFamilies.manropeBold, fontSize: 18, lineHeight: 24 },
  h3: { fontFamily: fontFamilies.semiBold, fontSize: 15, lineHeight: 20 },

  // Body text (Inter for readability)
  bodyLarge: { fontFamily: fontFamilies.regular, fontSize: 16, lineHeight: 24 },
  body: { fontFamily: fontFamilies.regular, fontSize: 15, lineHeight: 22 },
  bodySmall: { fontFamily: fontFamilies.regular, fontSize: 13, lineHeight: 18 },

  // Labels and UI text
  label: { fontFamily: fontFamilies.semiBold, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: fontFamilies.semiBold, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: fontFamilies.semiBold, fontSize: 15, lineHeight: 20 },

  // Caption (extra small text)
  caption: { fontFamily: fontFamilies.regular, fontSize: 11, lineHeight: 16 },
} satisfies Record<string, TypeToken>;

export type TypographyToken = keyof typeof typography;

/** For phone numbers, counts, statistics, and time values. */
export const tabularNumbers: TextStyle = { fontVariant: ['tabular-nums'] };
