import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader, AppText, FilterPill, FormError, PrimaryButton, ToggleRow } from '@/components/ui';
import { getMinDonors, MAX_UNITS, parseBloodGroup, RADIUS_OPTIONS_KM } from '@/features/donors/search-params';
import { Stepper } from '@/components/ui/stepper';
import { MoreFilters } from '@/features/donors/more-filters';
import { useFindDonors } from '@/features/donors/use-find-donors';
import { PlaceFields } from '@/features/location/place-fields';
import { BLOOD_GROUP_OPTIONS, formatBloodGroup } from '@/features/profile/blood-group';
import { colors, components, radii, spacing } from '@/theme';
import type { BloodGroup } from '@/types/domain';

/**
 * 09 Find Donors Screen
 * Design reference: FindDonors.dc.html
 */
export default function FindDonorsScreen() {
  const { bloodGroup, requestId, requiredUnits } = useLocalSearchParams<{
    bloodGroup?: string;
    requestId?: string;
    requiredUnits?: string;
  }>();

  // The tab stays mounted, so remount the form when it is opened for another request
  return (
    <FindDonorsForm
      key={requestId ?? 'no-request'}
      initialBloodGroup={parseBloodGroup(bloodGroup)}
      requestId={requestId}
      requiredUnits={requestId ? requiredUnits : undefined}
    />
  );
}

interface FindDonorsFormProps {
  initialBloodGroup?: BloodGroup;
  /** When set, found donors are invited to this request. */
  requestId?: string;
  /** Units the request needs; sets how many donors are wanted before other groups are added. */
  requiredUnits?: string;
}

function FindDonorsForm({ initialBloodGroup = 'O_NEGATIVE', requestId, requiredUnits }: FindDonorsFormProps) {
  const form = useFindDonors(initialBloodGroup, requestId, requiredUnits);

  return (
    <View style={styles.container}>
      <AppHeader title="Find donors" backAction="none" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {requestId && <RequestBanner />}

        <View style={styles.field}>
          <AppText variant="label">Blood group needed</AppText>
          <View style={styles.pills}>
            {BLOOD_GROUP_OPTIONS.map((option) => (
              <FilterPill
                key={option.value}
                label={option.label}
                selected={form.bloodGroup === option.value}
                onPress={() => form.setBloodGroup(option.value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <AppText variant="label">Units needed</AppText>
          <Stepper
            value={form.units}
            min={1}
            max={MAX_UNITS}
            onChange={form.setUnits}
            suffix={form.units === 1 ? 'unit' : 'units'}
            disabled={form.unitsFromRequest}
          />
          <AppText variant="bodySmall" color="textSecondary">
            {form.unitsFromRequest
              ? 'Set by your request.'
              : `Some donors will say no, so we look for at least ${getMinDonors(String(form.units))}.`}
          </AppText>
        </View>

        <View style={styles.field}>
          <AppText variant="label">Search near</AppText>
          <PlaceFields
            value={form.place}
            detectLabel="Use my location"
            detectedText="Searching around the position of your phone."
            errors={form.placeErrors}
          />
        </View>

        <View style={styles.field}>
          <AppText variant="label">Search radius</AppText>
          <View style={styles.pills}>
            {RADIUS_OPTIONS_KM.map((radius) => (
              <FilterPill
                key={radius}
                label={`${radius} km`}
                selected={form.radiusKm === radius}
                onPress={() => form.setRadiusKm(radius)}
              />
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <ToggleRow
            label="Available donors only"
            value={form.availableOnly}
            onChange={form.setAvailableOnly}
          />
          {form.bloodGroup !== 'O_NEGATIVE' && (
            <ToggleRow
              label="Include compatible groups"
              help={`If fewer than ${getMinDonors(String(form.units))} ${formatBloodGroup(form.bloodGroup)} donors are found, also show donors whose blood a ${formatBloodGroup(form.bloodGroup)} patient can receive.`}
              value={form.includeCompatible}
              onChange={form.setIncludeCompatible}
            />
          )}
        </View>

        <MoreFilters filters={form.filters} onChange={form.updateFilters} onClear={form.clearFilters} />

        {form.searchError && <FormError message={form.searchError} />}
        <PrimaryButton
          label={`Find ${formatBloodGroup(form.bloodGroup)} donors`}
          onPress={() => void form.search()}
          loading={form.searching}
          fullWidth
        />
        <AppText variant="bodySmall" color="textSecondary" align="center">
          Donor phone numbers and addresses are never shown in results.
        </AppText>
      </ScrollView>
    </View>
  );
}

function RequestBanner() {
  return (
    <View style={styles.banner}>
      <AppText variant="body" style={styles.bannerText}>
        Inviting donors to your request
      </AppText>
      <Pressable
        onPress={() => router.setParams({ requestId: undefined, bloodGroup: undefined, requiredUnits: undefined } as any)}
        accessibilityRole="button"
        accessibilityLabel="Stop inviting to this request"
        hitSlop={spacing.md}
      >
        <AppText variant="label" color="primary">
          Clear
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.xxl,
  },
  field: {
    gap: spacing.sm,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  card: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: components.border.default,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.primaryLight,
  },
  bannerText: {
    flex: 1,
  },
});
