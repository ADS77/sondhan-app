import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  EmptyState,
  ErrorState,
  FAB,
  FilterPill,
  LoadingState,
  RequestCard,
  ScreenContainer,
} from '@/components/ui';
import { useMyBloodRequests } from '@/features/blood-requests/use-blood-requests';
import { spacing } from '@/theme';

type StatusFilter = 'all' | 'active' | 'fulfilled' | 'cancelled' | 'expired';

/**
 * My Requests Screen
 *
 * Shows list of blood donation requests created by the current user.
 * Features:
 * - Tab filtering by status (All, Active, Fulfilled, Cancelled, Expired)
 * - Pull to refresh
 * - Empty states
 * - FAB to create new request
 *
 * Route: /(requests)/
 */
export default function MyRequestsScreen() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const {
    data,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useMyBloodRequests(statusFilter === 'all' ? undefined : statusFilter);

  const requests = data?.requests ?? [];
  const totalCount = data?.totalCount ?? 0;

  if (isLoading && !isRefetching) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading your requests..." />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Failed to load requests"
          description="Could not load your blood requests. Please try again."
          onRetry={() => void refetch()}
        />
      </ScreenContainer>
    );
  }

  return (
    <>
      <ScreenContainer>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <AppText variant="h1">My Requests</AppText>
            <AppText variant="body" color="textSecondary">
              {totalCount} {totalCount === 1 ? 'request' : 'requests'}
            </AppText>
          </View>

          {/* Status Filter Pills */}
          <View style={styles.filterSection}>
            <FilterPill
              label="All"
              selected={statusFilter === 'all'}
              onPress={() => setStatusFilter('all')}
              variant="outlined"
            />
            <FilterPill
              label="Active"
              selected={statusFilter === 'active'}
              onPress={() => setStatusFilter('active')}
              variant="outlined"
            />
            <FilterPill
              label="Fulfilled"
              selected={statusFilter === 'fulfilled'}
              onPress={() => setStatusFilter('fulfilled')}
              variant="outlined"
            />
            <FilterPill
              label="Cancelled"
              selected={statusFilter === 'cancelled'}
              onPress={() => setStatusFilter('cancelled')}
              variant="outlined"
            />
            <FilterPill
              label="Expired"
              selected={statusFilter === 'expired'}
              onPress={() => setStatusFilter('expired')}
              variant="outlined"
            />
          </View>

          {/* Requests List */}
          {requests.length === 0 ? (
            <EmptyState
              title={getEmptyStateTitle(statusFilter)}
              description={getEmptyStateDescription(statusFilter)}
            />
          ) : (
            <FlatList
              data={requests}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => router.push(`/(requests)/${item.id}` as any)}
                  accessibilityRole="button"
                  accessibilityLabel={`View request details for ${item.hospital}`}
                >
                  <RequestCard
                    request={{
                      id: item.id,
                      bloodGroup: item.bloodGroup,
                      units: item.units,
                      hospital: item.hospital,
                      location: item.location.city,
                      status: item.status,
                      urgent: item.urgency === 'emergency',
                      requiredBy: item.requiredBy ?? undefined,
                      responseCount: item.responseCount,
                    }}
                  />
                </Pressable>
              )}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              onRefresh={() => void refetch()}
              refreshing={isRefetching}
            />
          )}
        </View>
      </ScreenContainer>

      {/* FAB to Create New Request */}
      <FAB
        icon={<AppText style={styles.fabIcon}>+</AppText>}
        label="New request"
        onPress={() => {
          /* TODO: Navigate to create request */
        }}
        position="bottom-right"
      />
    </>
  );
}

function getEmptyStateTitle(filter: StatusFilter): string {
  switch (filter) {
    case 'all':
      return 'No requests yet';
    case 'active':
      return 'No active requests';
    case 'fulfilled':
      return 'No fulfilled requests';
    case 'cancelled':
      return 'No cancelled requests';
    case 'expired':
      return 'No expired requests';
  }
}

function getEmptyStateDescription(filter: StatusFilter): string {
  switch (filter) {
    case 'all':
      return 'You haven\'t created any blood donation requests yet. Tap the button below to create your first request.';
    case 'active':
      return 'You have no active blood requests at the moment.';
    case 'fulfilled':
      return 'You have no fulfilled requests.';
    case 'cancelled':
      return 'You have no cancelled requests.';
    case 'expired':
      return 'You have no expired requests.';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.lg,
    padding: spacing.base,
  },
  header: {
    gap: spacing.xs,
  },
  filterSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  list: {
    gap: spacing.base,
    paddingBottom: spacing.base + 70, // Extra padding for FAB
  },
  fabIcon: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
