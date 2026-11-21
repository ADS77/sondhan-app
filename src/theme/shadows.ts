import type { ViewStyle } from 'react-native';

import { colors } from './colors';

/**
 * Subtle elevation only where structure requires it. Cards should rely on
 * spacing and surface contrast first.
 */
export const shadows = {
  none: {},
  sm: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  lg: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
} satisfies Record<string, ViewStyle>;

export type ShadowToken = keyof typeof shadows;
