import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import { AppText } from '@/components/ui';
import { useAvailabilityToggle, useLocationUpdate } from '@/features/profile/use-profile-edit';
import { useLocation } from '@/hooks/use-location';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 30 Availability Screen
 * Design reference: Availability.dc.html
 *
 * Configure donor availability preferences including toggle and location.
 */

/** Format last donation date with days since */
function formatLastDonation(isoString: string | null | undefined): { text: string; daysSince: number } {
  if (!isoString) {
    return { text: 'No donation recorded', daysSince: 0 };
  }
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const daysSince = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const formatted = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  return { text: formatted, daysSince };
}

/** Calculate progress for donation eligibility (90-120 days typical) */
function getDonationProgress(daysSince: number): number {
  if (daysSince <= 0) return 0;
  if (daysSince >= 90) return 100;
  return Math.round((daysSince / 90) * 100);
}

export default function AvailabilityScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const profile = useSessionStore((state) => state.profile);
  const refreshProfile = useSessionStore((state) => state.refreshProfile);

  const availabilityToggle = useAvailabilityToggle();
  const locationUpdateMutation = useLocationUpdate();
  const { location, requestLocation, isLoading: isLocationLoading } = useLocation(false);

  const [isSaving, setIsSaving] = useState(false);

  // Profile data
  const isAvailable = profile?.isAvailable ?? false;
  const { text: lastDonationText, daysSince } = formatLastDonation(profile?.lastDonationDate);
  const progress = getDonationProgress(daysSince);

  // Location - prefer fresh location if fetched, otherwise use profile
  const city = location?.city ?? profile?.location?.city ?? '';
  const district = location?.district ?? profile?.location?.district ?? '';
  const locationDisplay = [city, district].filter(Boolean).join(', ') || 'Location not set';

  const handleToggleAvailability = useCallback(() => {
    availabilityToggle.mutate(!isAvailable, {
      onError: (error) => Alert.alert('Could not update availability', toApiError(error).message),
    });
  }, [availabilityToggle, isAvailable]);

  const handleUpdateLocation = useCallback(async () => {
    await requestLocation();
  }, [requestLocation]);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      // If we have new location coordinates, update them
      if (location?.latitude && location?.longitude) {
        await locationUpdateMutation.mutateAsync({
          latitude: location.latitude,
          longitude: location.longitude,
        });
      }
      await refreshProfile();
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [location, locationUpdateMutation, refreshProfile, router]);

  const isUpdating = availabilityToggle.isPending || isSaving;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Donor availability</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Hero card */}
          <View style={[styles.heroCard, isAvailable && styles.heroCardActive]}>
            <View style={styles.heroContent}>
              <View style={styles.heroInfo}>
                <AppText style={[styles.heroTitle, isAvailable && styles.heroTitleActive]}>
                  {isAvailable ? 'Available to donate' : 'Not available'}
                </AppText>
                <AppText style={styles.heroSubtitle}>
                  {isAvailable
                    ? 'Nearby requesters can find and contact you.'
                    : "You won't appear in searches or receive new requests."}
                </AppText>
              </View>
              <Pressable
                style={[styles.toggle, isAvailable && styles.toggleOn]}
                onPress={handleToggleAvailability}
                disabled={availabilityToggle.isPending}
                accessibilityRole="switch"
                accessibilityState={{ checked: isAvailable }}
              >
                <View style={[styles.toggleThumb, isAvailable && styles.toggleThumbOn]} />
              </Pressable>
            </View>
          </View>

          {/* Location card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <AppText style={styles.cardTitle}>Your location</AppText>
            </View>

            <View style={styles.locationRow}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                <Circle cx="12" cy="10" r="2.5" />
              </Svg>
              <AppText style={styles.locationText}>{locationDisplay}</AppText>
            </View>

            <Pressable
              style={styles.updateLocationButton}
              onPress={handleUpdateLocation}
              disabled={isLocationLoading}
              accessibilityRole="button"
            >
              {isLocationLoading ? (
                <ActivityIndicator size="small" color={colors.navy} />
              ) : (
                <>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="7" />
                    <Circle cx="12" cy="12" r="2.5" />
                  </Svg>
                  <AppText style={styles.updateLocationText}>Update from current location</AppText>
                </>
              )}
            </Pressable>

            <AppText style={styles.cardHelp}>
              Your exact address is never shared. Only your area is visible to requesters.
            </AppText>
          </View>

          {/* Last donation card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <AppText style={styles.cardTitle}>Last donation</AppText>
            </View>

            <View style={styles.lastDonationInfo}>
              <AppText style={styles.lastDonationDate}>{lastDonationText}</AppText>
              {daysSince > 0 && (
                <AppText style={styles.lastDonationDays}>{daysSince} days ago</AppText>
              )}
            </View>

            {/* Progress bar */}
            {daysSince > 0 && (
              <>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} />
                </View>
                <AppText style={styles.cardHelp}>
                  {daysSince >= 90
                    ? 'You may be eligible to donate again. Always follow the blood bank\'s assessment.'
                    : `${90 - daysSince} more days until typical eligibility (90 days for whole blood).`}
                </AppText>
              </>
            )}

            {daysSince === 0 && (
              <AppText style={styles.cardHelp}>
                Record your donation date to help track eligibility.
              </AppText>
            )}
          </View>

          {/* Info card */}
          <View style={styles.infoCard}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
              <Circle cx="12" cy="12" r="9" />
              <Path d="M12 8v4M12 16h.01" />
            </Svg>
            <AppText style={styles.infoText}>
              When available, you&apos;ll receive notifications for matching blood requests in your area.
              You can always decline individual requests.
            </AppText>
          </View>

          {/* Save button */}
          <Pressable
            style={[styles.saveButton, isUpdating && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={isUpdating}
            accessibilityRole="button"
          >
            {isUpdating ? (
              <ActivityIndicator size="small" color={colors.surface} />
            ) : (
              <AppText style={styles.saveButtonText}>Save changes</AppText>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 16,
  },
  heroCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  heroCardActive: {
    backgroundColor: '#F3FAF6',
    borderColor: '#BFE3CF',
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  heroTitle: {
    fontSize: 20,
    fontFamily: 'Manrope_700Bold',
    color: colors.navy,
  },
  heroTitleActive: {
    color: '#155C39',
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  toggle: {
    width: 52,
    height: 32,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    padding: 2,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: '#2E9D65',
  },
  toggleThumb: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  cardHelp: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  updateLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 8,
  },
  updateLocationText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  lastDonationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastDonationDate: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  lastDonationDays: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  progressBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#2E9D65',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  saveButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
});
