import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { LedgerEntry, RewardPerson } from '@/features/admin/admin-api';
import {
  AppCard,
  AppHeader,
  AppText,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from '@/components/ui';
import { formatDate, formatPoints } from '@/features/admin/admin-rules';
import { useLedger, useRewardPerson } from '@/features/admin/use-admin';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { getRewardTitle } from '@/features/rewards/reward-texts';
import { colors, spacing } from '@/theme';

/** Someone's points and what they were for. */
export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const person = useRewardPerson(id);
  const ledger = useLedger(id);

  const refresh = () => {
    void person.refetch();
    void ledger.refetch();
  };

  const reverse = (entry: LedgerEntry) =>
    router.push({
      pathname: '/(profile)/admin/reverse/[entryId]' as any,
      params: { entryId: entry.id, code: entry.code, points: String(entry.points) },
    });

  if (!person.data || !ledger.data) {
    return (
      <View style={styles.container}>
        <AppHeader title="Points" />
        {person.isLoading || ledger.isLoading ? (
          <LoadingState />
        ) : (
          <ErrorState title="Could not load this person" onRetry={refresh} />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Points" />
      <FlatList
        data={ledger.data.pages.flatMap((page) => page.data)}
        keyExtractor={(entry) => entry.id}
        renderItem={({ item }) => <EntryCard entry={item} onReverse={() => reverse(item)} />}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
        refreshControl={
          <RefreshControl
            refreshing={ledger.isRefetching && !ledger.isFetchingNextPage}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <PersonHeader
            person={person.data}
            onCorrect={() => router.push(`/(profile)/admin/correct/${id}` as any)}
            onOpenAccount={() => router.push(`/(profile)/admin/account/${id}` as any)}
          />
        }
        ListEmptyComponent={<EmptyState title="No points yet" />}
        ListFooterComponent={
          ledger.hasNextPage ? (
            <SecondaryButton
              label="Show more"
              onPress={() => void ledger.fetchNextPage()}
              loading={ledger.isFetchingNextPage}
              fullWidth
            />
          ) : undefined
        }
      />
    </View>
  );
}

type PersonHeaderProps = {
  person: RewardPerson;
  onCorrect: () => void;
  onOpenAccount: () => void;
};

function PersonHeader({ person, onCorrect, onOpenAccount }: PersonHeaderProps) {
  const bloodGroup = formatBloodGroup(person.bloodGroup);

  return (
    <AppCard style={styles.card}>
      <AppText variant="h2">{person.name}</AppText>
      <AppText color="textSecondary">
        {[bloodGroup, person.documentVerified && 'blood report checked'].filter(Boolean).join(' · ')}
      </AppText>
      <AppText variant="h1" color="primary" numeric>
        {person.points.toLocaleString('en-US')} points
      </AppText>
      <PrimaryButton label="Add or take away points" onPress={onCorrect} fullWidth />
      <SecondaryButton label="Open account" onPress={onOpenAccount} fullWidth />
    </AppCard>
  );
}

function EntryCard({ entry, onReverse }: { entry: LedgerEntry; onReverse: () => void }) {
  return (
    <AppCard style={styles.card}>
      <View accessible style={styles.row}>
        <View style={styles.rowText}>
          <AppText variant="h3">{getRewardTitle(entry.code)}</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {formatDate(entry.createdAtEpochMs)}
          </AppText>
          {entry.note && <AppText variant="bodySmall">{entry.note}</AppText>}
        </View>
        <AppText variant="h3" color={entry.points < 0 ? 'error' : 'successDark'} numeric>
          {formatPoints(entry.points)}
        </AppText>
      </View>
      {entry.reversed && <StatusBadge label="Reversed" />}
      {entry.reversible && <SecondaryButton label="Reverse" onPress={onReverse} />}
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
