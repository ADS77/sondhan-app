import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';

import { AppText } from './app-text';

const BADGE_SIZE = 18;
const MAX_COUNT = 9;

interface CountBadgeProps {
  count: number;
  /** Where the badge sits on its button. */
  style?: StyleProp<ViewStyle>;
}

/** Small red circle with a number, for the corner of an icon button. Hidden at zero. */
export function CountBadge({ count, style }: CountBadgeProps) {
  if (count <= 0) {
    return null;
  }
  return (
    <View style={[styles.badge, style]}>
      {/* The circle has a fixed size; screen readers get the number from the button's label */}
      <AppText style={styles.text} allowFontScaling={false}>
        {count > MAX_COUNT ? `${MAX_COUNT}+` : count}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    minWidth: BADGE_SIZE,
    height: BADGE_SIZE,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...typography.label,
    fontSize: 10,
    // As high as the circle, and without Android's extra font space, so the number is centred
    lineHeight: BADGE_SIZE,
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
    color: colors.textInverse,
  },
});
