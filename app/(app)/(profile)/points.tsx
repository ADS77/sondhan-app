import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RewardEntry, RewardSummary } from '@/api/rewards-api';
import { AppCard, AppHeader, AppText, EmptyState, ErrorState, LoadingState, SecondaryButton } from '@/components/ui';
import { getLevelProgress, getNextLevelText } from '@/features/rewards/level-progress';
import { ProgressBar } from '@/features/rewards/progress-bar';
import { getRewardTitle, WAYS_TO_EARN } from '@/features/rewards/reward-texts';
import { useRewardHistory, useRewardSummary } from '@/features/rewards/use-rewards';
import { colors, spacing } from '@/theme';

/** The user's points and what they were for. */
export default function PointsScreen() {
  const insets = useSafeAreaInsets();
  const summary = useRewardSummary();
  const history = useRewardHistory();
  const entries = history.data?.pages.flatMap((page) => page.data) ?? [];

  const refresh = () => {
    void summary.refetch();
    void history.refetch();
  };

  if (summary.isLoading || history.isLoading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Points" />
        <LoadingState message="Loading your points…" />
      </View>
    );
  }

  if (!summary.data || !history.data) {
    return (
      <View style={styles.container}>
        <AppHeader title="Points" />
        <ErrorState title="Could not load your points" onRetry={refresh} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Points" />
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.id}
        renderItem={({ item }) => <RewardRow entry={item} />}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
        refreshControl={
          <RefreshControl
            refreshing={history.isRefetching && !history.isFetchingNextPage}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={<PointsHeader summary={summary.data} />}
        ListEmptyComponent={
          <EmptyState title="No points yet" description="They appear here soon after you help someone." />
        }
        ListFooterComponent={
          history.hasNextPage ? (
            <SecondaryButton
              label="Show more"
              onPress={() => void history.fetchNextPage()}
              loading={history.isFetchingNextPage}
              fullWidth
            />
          ) : undefined
        }
      />
    </View>
  );
}

function PointsHeader({ summary }: { summary: RewardSummary }) {
  const { points, level } = summary;

  return (
    <View style={styles.header}>
      <AppCard style={styles.total}>
        <View accessible style={styles.total}>
          <AppText variant="display" color="primary" numeric>
            {points.toLocaleString('en-US')}
          </AppText>
          <AppText color="textSecondary">points</AppText>
        </View>
      </AppCard>
      <AppCard>
        <View accessible style={styles.level}>
          <AppText variant="h3">{`Level ${level.number}: ${level.title}`}</AppText>
          <ProgressBar progress={getLevelProgress(points, level)} />
          <AppText variant="bodySmall" color="textSecondary">
            {getNextLevelText(points, level)}
          </AppText>
        </View>
      </AppCard>
      <AppCard style={styles.ways}>
        <AppText variant="h3">How to earn points</AppText>
        {WAYS_TO_EARN.map((way) => (
          <AppText key={way} variant="bodySmall" color="textSecondary">
            • {way}
          </AppText>
        ))}
        <AppText variant="bodySmall" color="textSecondary">
          Points are a thank-you. They have no money value and never decide who gets blood.
        </AppText>
      </AppCard>
      <AppText variant="h3">History</AppText>
    </View>
  );
}

function RewardRow({ entry }: { entry: RewardEntry }) {
  const date = new Date(entry.createdAtEpochMs).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <AppCard>
      <View accessible style={styles.row}>
        <View style={styles.rowText}>
          <AppText variant="h3">{getRewardTitle(entry.code)}</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {date}
          </AppText>
          {entry.note && <AppText variant="bodySmall">{entry.note}</AppText>}
        </View>
        <AppText variant="h3" color={entry.points < 0 ? 'error' : 'successDark'} numeric>
          {entry.points > 0 ? `+${entry.points}` : entry.points}
        </AppText>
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
  header: {
    gap: spacing.md,
  },
  total: {
    alignItems: 'center',
  },
  level: {
    gap: spacing.sm,
  },
  ways: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: spacing.xxs,
  },
});
