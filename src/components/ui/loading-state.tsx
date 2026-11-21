import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { colors, spacing } from '@/theme';

type LoadingStateProps = {
  message?: string;
};

export function LoadingState({ message = 'Loading…' }: LoadingStateProps) {
  return (
    <View style={styles.container} accessible accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.primary} />
      <AppText variant="body" color="textSecondary" align="center">
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxxl,
  },
});
