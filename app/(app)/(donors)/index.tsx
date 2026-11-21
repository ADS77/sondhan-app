import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppText,
  EmptyState,
  ErrorState,
  FilterPill,
  LoadingState,
  ScreenContainer,
  SecondaryButton,
} from '@/components/ui';
import { DonorCard } from '@/features/donor-search/donor-card';
import { useDonorSearch, type SearchFilters } from '@/features/donor-search/use-donor-search';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { BLOOD_GROUPS } from '@/types/domain';
import { colors, spacing } from '@/theme';

// Default location: Dhaka, Bangladesh (for MVP - will be replaced with GPS)
const DEFAULT_LOCATION = {
  latitude: 23.8103,
  longitude: 90.4125,
  city: 'Dhaka',
};

export default function SearchScreen() {
  const [filters, setFilters] = useState<SearchFilters>({
    bloodGroup: undefined,
    verifiedOnly: false,
    availableOnly: true,
    radiusKm: 10,
  });
  const [location] = useState(DEFAULT_LOCATION);

  const { data, isLoading, error, refetch } = useDonorSearch({
    location,
    filters,
  });

  const handleBloodGroupToggle = (group: string) => {
    setFilters((prev) => ({
      ...prev,
      bloodGroup: prev.bloodGroup === group ? undefined : group,
    }));
  };

  const handleRadiusChange = (radiusKm: number) => {
    setFilters((prev) => ({ ...prev, radiusKm }));
  };

  const handleClearFilters = () => {
    setFilters({
      bloodGroup: undefined,
      verifiedOnly: false,
      availableOnly: true,
      radiusKm: 10,
    });
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingState message="Searching for donors..." />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Search failed"
          description="Could not search for donors. Check your connection and try again."
          onRetry={() => void refetch()}
        />
      </ScreenContainer>
    );
  }

  const donors = data?.donors ?? [];
  const totalHits = data?.totalHits ?? 0;
  const searchRadius = data?.searchRadiusKm ?? filters.radiusKm;

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <AppText variant="h1">Find donors</AppText>
          <AppText variant="body" color="textSecondary">
            Searching near {location.city} within {searchRadius} km
          </AppText>
        </View>

        {/* Quick Filters - Using FilterPill components */}
        <View style={styles.filtersSection}>
          <View style={styles.filterGroup}>
            <AppText variant="body" color="textSecondary" style={styles.filterLabel}>
              Blood group
            </AppText>
            <View style={styles.filterPillsRow}>
              {BLOOD_GROUPS.map((group) => (
                <FilterPill
                  key={group}
                  label={formatBloodGroup(group) ?? ''}
                  selected={filters.bloodGroup === group}
                  onPress={() => handleBloodGroupToggle(group)}
                  variant="outlined"
                />
              ))}
            </View>
          </View>

          <View style={styles.filterGroup}>
            <AppText variant="body" color="textSecondary" style={styles.filterLabel}>
              Options
            </AppText>
            <View style={styles.filterPillsRow}>
              <FilterPill
                label="✓ Verified"
                selected={filters.verifiedOnly}
                onPress={() => setFilters((prev) => ({ ...prev, verifiedOnly: !prev.verifiedOnly }))}
                variant="outlined"
              />
              <FilterPill
                label="Available"
                selected={filters.availableOnly}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, availableOnly: !prev.availableOnly }))
                }
                variant="outlined"
              />
            </View>
          </View>

          <View style={styles.filterGroup}>
            <AppText variant="body" color="textSecondary" style={styles.filterLabel}>
              Search radius
            </AppText>
            <View style={styles.filterPillsRow}>
              {[5, 10, 20, 50].map((radius) => (
                <FilterPill
                  key={radius}
                  label={`${radius} km`}
                  selected={filters.radiusKm === radius}
                  onPress={() => handleRadiusChange(radius)}
                  variant="outlined"
                />
              ))}
            </View>
          </View>

          {(filters.bloodGroup || filters.verifiedOnly || filters.radiusKm !== 10) && (
            <SecondaryButton
              label="Clear all filters"
              onPress={handleClearFilters}
              fullWidth
            />
          )}
        </View>

        {/* Results */}
        {donors.length === 0 ? (
          <EmptyState
            title="No donors found"
            description="Try adjusting your filters or search radius to find more donors."
          />
        ) : (
          <View style={styles.resultsContainer}>
            <AppText variant="body" color="textSecondary" style={styles.resultsCount}>
              Found {totalHits} donor{totalHits !== 1 ? 's' : ''}
            </AppText>

            <FlatList
              data={donors}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <DonorCard donor={item} />}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>
    </ScreenContainer>
  );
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
  filtersSection: {
    gap: spacing.lg,
  },
  filterGroup: {
    gap: spacing.sm,
  },
  filterLabel: {
    marginBottom: spacing.xs / 2,
  },
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  resultsContainer: {
    flex: 1,
    gap: spacing.sm,
  },
  resultsCount: {
    paddingHorizontal: spacing.xs,
  },
  list: {
    gap: spacing.base,
    paddingBottom: spacing.base,
  },
});
