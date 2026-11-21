import {
  configureFonts,
  MD3LightTheme,
  MD3TypescaleKey,
  type MD3Theme,
} from 'react-native-paper';

import { colors } from './colors';
import { fontFamilies } from './typography';

/**
 * Each Inter weight is a distinct asset. Keep the numeric weight at 400 so the
 * platform does not synthesize an extra bold on top of the chosen family.
 */
const fontVariant = (fontFamily: string) => ({ fontFamily, fontWeight: '400' } as const);

type FontVariant = MD3Theme['fonts'][MD3TypescaleKey];
type FontConfig = Partial<Record<MD3TypescaleKey, Partial<FontVariant>>>;

const fontConfig: FontConfig = {
  displayLarge: fontVariant(fontFamilies.bold),
  displayMedium: fontVariant(fontFamilies.bold),
  displaySmall: fontVariant(fontFamilies.bold),
  headlineLarge: fontVariant(fontFamilies.bold),
  headlineMedium: fontVariant(fontFamilies.semiBold),
  headlineSmall: fontVariant(fontFamilies.semiBold),
  titleLarge: fontVariant(fontFamilies.semiBold),
  titleMedium: fontVariant(fontFamilies.semiBold),
  titleSmall: fontVariant(fontFamilies.medium),
  labelLarge: fontVariant(fontFamilies.semiBold),
  labelMedium: fontVariant(fontFamilies.medium),
  labelSmall: fontVariant(fontFamilies.medium),
  bodyLarge: fontVariant(fontFamilies.regular),
  bodyMedium: fontVariant(fontFamilies.regular),
  bodySmall: fontVariant(fontFamilies.regular),
};

const surfaceDisabled = `${colors.textPrimary}1F`;

export const paperTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    onPrimary: colors.textInverse,
    primaryContainer: colors.primaryLight,
    onPrimaryContainer: colors.primaryDark,

    secondary: colors.textSecondary,
    onSecondary: colors.textInverse,
    secondaryContainer: colors.background,
    onSecondaryContainer: colors.textPrimary,

    tertiary: colors.info,
    onTertiary: colors.textInverse,
    tertiaryContainer: colors.infoLight,
    onTertiaryContainer: colors.info,

    background: colors.background,
    onBackground: colors.textPrimary,
    surface: colors.surface,
    onSurface: colors.textPrimary,
    surfaceVariant: colors.background,
    onSurfaceVariant: colors.textSecondary,
    surfaceDisabled,
    onSurfaceDisabled: colors.textDisabled,

    outline: colors.borderStrong,
    outlineVariant: colors.border,

    error: colors.error,
    onError: colors.textInverse,
    errorContainer: colors.errorLight,
    onErrorContainer: colors.error,

    inverseSurface: colors.textPrimary,
    inverseOnSurface: colors.surface,
    inversePrimary: colors.primaryLight,

    shadow: colors.textPrimary,
    scrim: colors.overlay,
    backdrop: colors.overlay,

    // The design system relies on surface contrast and borders, not tints.
    elevation: {
      level0: colors.transparent,
      level1: colors.surface,
      level2: colors.surface,
      level3: colors.surface,
      level4: colors.surface,
      level5: colors.surface,
    },
  },
  fonts: configureFonts({ config: fontConfig }),
};
