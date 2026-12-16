import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { AppHeader, AppText, FilterPill, FormError, PrimaryButton } from '@/components/ui';
import { parseBloodGroup, RADIUS_OPTIONS_KM } from '@/features/donors/search-params';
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
  const { bloodGroup, requestId } = useLocalSearchParams<{ bloodGroup?: string; requestId?: string }>();

  // The tab stays mounted, so remount the form when it is opened for another request
  return (
    <FindDonorsForm
      key={requestId ?? 'no-request'}
      initialBloodGroup={parseBloodGroup(bloodGroup)}
      requestId={requestId}
    />
  );
}

interface FindDonorsFormProps {
  initialBloodGroup?: BloodGroup;
  /** When set, found donors are invited to this request. */
  requestId?: string;
}

function FindDonorsForm({ initialBloodGroup = 'O_NEGATIVE', requestId }: FindDonorsFormProps) {
  const form = useFindDonors(initialBloodGroup, requestId);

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
          <ToggleRow label="Verified donors only" value={form.verifiedOnly} onChange={form.setVerifiedOnly} />
        </View>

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
        onPress={() => router.setParams({ requestId: undefined, bloodGroup: undefined } as any)}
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

interface ToggleRowProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ label, value, onChange }: ToggleRowProps) {
  return (
    <View style={styles.toggleRow}>
      <AppText variant="body">{label}</AppText>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.surface}
        accessibilityLabel={label}
      />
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
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: components.touchTarget.min,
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
