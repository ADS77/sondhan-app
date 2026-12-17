import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

interface ProgressBarProps {
  /** From 0 to 1. */
  progress: number;
}

/** Only decoration: the text next to it says the same, so screen readers skip the bar. */
export function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <View style={styles.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: spacing.sm,
    borderRadius: radii.full,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
});
