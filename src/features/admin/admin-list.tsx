import type { ReactElement } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader, AppText, EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { colors, spacing } from '@/theme';

type AdminListProps<T> = {
  title: string;
  /** Shown above the list. */
  intro?: string;
  emptyTitle: string;
  query: { data: T[] | undefined; isLoading: boolean; isRefetching: boolean; refetch: () => unknown };
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactElement;
};

/** A screen with one list: loading, failed, empty or filled. */
export function AdminList<T>({ title, intro, emptyTitle, query, getKey, renderItem }: AdminListProps<T>) {
  const insets = useSafeAreaInsets();
  const refresh = () => void query.refetch();

  return (
    <View style={styles.container}>
      <AppHeader title={title} />
      {query.isLoading && <LoadingState />}
      {!query.isLoading && !query.data && <ErrorState title="Could not load the list" onRetry={refresh} />}
      {query.data && (
        <FlatList
          data={query.data}
          keyExtractor={getKey}
          renderItem={({ item }) => renderItem(item)}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
          refreshControl={
            <RefreshControl refreshing={query.isRefetching} onRefresh={refresh} tintColor={colors.primary} />
          }
          ListHeaderComponent={intro ? <AppText color="textSecondary">{intro}</AppText> : undefined}
          ListEmptyComponent={<EmptyState title={emptyTitle} />}
        />
      )}
    </View>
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
});
