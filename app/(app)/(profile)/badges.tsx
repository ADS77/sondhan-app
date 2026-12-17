import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Badge } from '@/api/rewards-api';
import { AppCard, AppHeader, AppText, ErrorState, LoadingState, StatusBadge } from '@/components/ui';
import { ProgressBar } from '@/features/rewards/progress-bar';
import { useBadges } from '@/features/rewards/use-rewards';
import { colors, spacing } from '@/theme';

/** Every badge: the ones the user has, and how far the others are. */
export default function BadgesScreen() {
  const insets = useSafeAreaInsets();
  const { data: badges, isLoading, isRefetching, refetch } = useBadges();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Badges" />
        <LoadingState message="Loading your badges…" />
      </View>
    );
  }

  if (!badges) {
    return (
      <View style={styles.container}>
        <AppHeader title="Badges" />
        <ErrorState title="Could not load your badges" onRetry={() => void refetch()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Badges" />
      <FlatList
        data={badges}
        keyExtractor={(badge) => badge.code}
        renderItem={({ item }) => <BadgeCard badge={item} />}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          <AppText variant="bodySmall" color="textSecondary">
            Badges are a thank-you and appear on your donor profile. There is no hurry: your health and the 90 days
            between donations always come first.
          </AppText>
        }
      />
    </View>
  );
}

function BadgeCard({ badge }: { badge: Badge }) {
  const earnedOn =
    badge.earnedAtEpochMs != null
      ? new Date(badge.earnedAtEpochMs).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
      : null;

  return (
    <AppCard>
      <View accessible style={styles.card}>
        <View style={styles.titleRow}>
          <AppText variant="h3" style={styles.title}>
            {badge.title}
          </AppText>
          {earnedOn && <StatusBadge label="Earned" tone="success" />}
        </View>
        <AppText variant="bodySmall" color="textSecondary">
          {badge.description}
        </AppText>
        {earnedOn ? (
          <AppText variant="bodySmall">Since {earnedOn}</AppText>
        ) : (
          <>
            <ProgressBar progress={badge.progress / badge.target} />
            <AppText variant="bodySmall">{`${badge.progress} of ${badge.target}`}</AppText>
          </>
        )}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
});
