import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, FilterPill, ToggleRow } from '@/components/ui';
import { colors, components, radii, spacing } from '@/theme';

import {
  countActiveFilters,
  DONATION_OPTIONS,
  RATING_OPTIONS,
  RECENT_LOCATION_DAYS,
  SORT_OPTIONS,
  type DonorFilterOptions,
} from './donor-filters';

interface MoreFiltersProps {
  filters: DonorFilterOptions;
  onChange: (change: Partial<DonorFilterOptions>) => void;
  onClear: () => void;
}

/** Order and narrowing of the donor search, folded away until needed. */
export function MoreFilters({ filters, onChange, onClear }: MoreFiltersProps) {
  const [open, setOpen] = useState(false);
  const active = countActiveFilters(filters);

  return (
    <View style={styles.card}>
      <Pressable
        style={styles.header}
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <AppText variant="body" style={styles.headerText}>
          {active > 0 ? `More filters (${active})` : 'More filters'}
        </AppText>
        <AppText variant="label" color="primary">
          {open ? 'Hide' : 'Show'}
        </AppText>
      </Pressable>

      {open && (
        <View style={styles.body}>
          <Choice label="Sort by">
            {SORT_OPTIONS.map((option) => (
              <FilterPill
                key={option.value}
                label={option.label}
                selected={filters.sort === option.value}
                onPress={() => onChange({ sort: option.value })}
              />
            ))}
          </Choice>

          <Choice label="Rating">
            <FilterPill label="Any" selected={filters.minRating === undefined} onPress={() => onChange({ minRating: undefined })} />
            {RATING_OPTIONS.map((stars) => (
              <FilterPill
                key={stars}
                label={`${stars}★ or more`}
                selected={filters.minRating === stars}
                onPress={() => onChange({ minRating: stars })}
              />
            ))}
          </Choice>

          <Choice label="Donations made">
            <FilterPill
              label="Any"
              selected={filters.minDonations === undefined}
              onPress={() => onChange({ minDonations: undefined })}
            />
            {DONATION_OPTIONS.map((count) => (
              <FilterPill
                key={count}
                label={`${count}+`}
                selected={filters.minDonations === count}
                onPress={() => onChange({ minDonations: count })}
              />
            ))}
          </Choice>

          <ToggleRow
            label="Blood group confirmed"
            help="Only donors whose blood report has been checked."
            value={filters.reportChecked}
            onChange={(reportChecked) => onChange({ reportChecked })}
          />
          <ToggleRow
            label="Recently active"
            help={`Only donors whose location was updated in the last ${RECENT_LOCATION_DAYS} days.`}
            value={filters.recentLocation}
            onChange={(recentLocation) => onChange({ recentLocation })}
          />

          {(filters.minRating !== undefined || filters.minDonations !== undefined) && (
            <AppText variant="bodySmall" color="textSecondary">
              Donors without ratings, or who keep their donation count private, are left out by these filters.
            </AppText>
          )}
          {active > 0 && (
            <Pressable onPress={onClear} accessibilityRole="button" hitSlop={spacing.sm} style={styles.clear}>
              <AppText variant="label" color="primary">
                Clear filters
              </AppText>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

function Choice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.choice}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.pills}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: components.border.default,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  headerText: {
    flex: 1,
  },
  body: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  choice: {
    gap: spacing.sm,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  clear: {
    alignSelf: 'flex-start',
  },
});
