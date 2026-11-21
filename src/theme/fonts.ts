import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';

/**
 * Font sources loaded at startup with `expo-font`'s `useFonts`.
 *
 * Updated to include Manrope font family for display/heading text
 * as required by the Sondhan_Mobile_UI design system.
 */
export const appFonts = {
  // Inter for body text, labels, and UI elements
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,

  // Manrope for display text and headings
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} as const;
