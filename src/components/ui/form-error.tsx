import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { colors, radii, spacing } from '@/theme';

type FormErrorProps = {
  message: string;
};

/** Server-side form error, announced to screen readers when it appears. */
export function FormError({ message }: FormErrorProps) {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <AppText variant="bodySmall" color="error">
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.errorLight,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
