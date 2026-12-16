import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useLocation, formatLocationDisplay } from '@/hooks/use-location';
import { BLOOD_GROUPS, type BloodGroup } from '@/types/domain';
import { colors } from '@/theme';

/**
 * 09 Find Donors Screen
 * Design reference: FindDonors.dc.html
 *
 * Search form for finding blood donors with filters.
 */
export default function FindDonorsScreen() {
  const { bloodGroup, requestId } = useLocalSearchParams<{ bloodGroup?: string; requestId?: string }>();

  // The tab stays mounted, so remount the form when it is opened for another request
  return (
    <FindDonorsForm
      key={requestId ?? 'no-request'}
      initialBloodGroup={BLOOD_GROUPS.find((group) => group === bloodGroup)}
      requestId={requestId}
    />
  );
}

type FindDonorsFormProps = {
  initialBloodGroup?: BloodGroup;
  /** When set, found donors are invited to this request. */
  requestId?: string;
};

function FindDonorsForm({ initialBloodGroup = 'O_NEGATIVE', requestId }: FindDonorsFormProps) {
  const insets = useSafeAreaInsets();
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<BloodGroup>(initialBloodGroup);
  const [units, setUnits] = useState(2);
  const [locationMode, setLocationMode] = useState<'current' | 'manual'>('current');
  const [selectedRadius, setSelectedRadius] = useState('10 km');
  const [advancedOpen, setAdvancedOpen] = useState(true);
  const [availableOnly, setAvailableOnly] = useState(true);
  const [likelyEligible, setLikelyEligible] = useState(true);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [compatibleGroups, setCompatibleGroups] = useState(false);

  // Location hook - auto-request on mount when in current location mode
  const { location, status: locationStatus, error: locationError, requestLocation, isLoading: isLoadingLocation } = useLocation();

  // Request location when switching to current location mode
  useEffect(() => {
    if (locationMode === 'current' && !location && locationStatus === 'idle') {
      void requestLocation();
    }
  }, [locationMode, location, locationStatus, requestLocation]);

  const radii = ['5 km', '10 km', '25 km', '50 km', 'Custom'];

  const handleIncrement = () => {
    if (units < 10) setUnits(units + 1);
  };

  const handleDecrement = () => {
    if (units > 1) setUnits(units - 1);
  };

  const handleSearch = () => {
    // Require location for search
    if (!location) {
      void requestLocation();
      return;
    }

    // Parse radius value to number
    const radiusKm = selectedRadius === 'Custom' ? 15 : parseInt(selectedRadius.replace(' km', ''), 10);

    // Navigate to search results with search params
    router.push({
      pathname: '/(donors)/search-results',
      params: {
        bloodGroup: selectedBloodGroup,
        ...(requestId && { requestId }),
        units: units.toString(),
        radiusKm: radiusKm.toString(),
        isAvailable: availableOnly ? 'true' : 'false',
        isVerified: verifiedOnly ? 'true' : 'false',
        latitude: location.latitude.toString(),
        longitude: location.longitude.toString(),
        locationName: formatLocationDisplay(location),
      },
    } as any);
  };

  const handleReset = () => {
    setSelectedBloodGroup(initialBloodGroup);
    setUnits(2);
    setLocationMode('current');
    setSelectedRadius('10 km');
    setAvailableOnly(true);
    setLikelyEligible(true);
    setVerifiedOnly(false);
    setCompatibleGroups(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <AppText style={styles.headerTitle}>Find donors</AppText>
        <Pressable
          style={styles.notificationButton}
          onPress={() => router.push('/(activity)/notifications' as any)}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
          </Svg>
          <View style={styles.notificationDot}>
            <AppText style={styles.notificationDotText}>3</AppText>
          </View>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {requestId && (
          <View style={styles.requestBanner}>
            <AppText style={styles.requestBannerText}>Inviting donors to your request</AppText>
            <Pressable
              onPress={() => router.setParams({ requestId: undefined, bloodGroup: undefined } as any)}
              accessibilityRole="button"
              accessibilityLabel="Stop inviting to this request"
              hitSlop={12}
            >
              <AppText style={styles.requestBannerAction}>Clear</AppText>
            </Pressable>
          </View>
        )}

        {/* Blood group needed */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.fieldLabel}>
            Blood group needed <AppText style={styles.required}>*</AppText>
          </AppText>
          <View style={styles.bloodGroupGrid}>
            {BLOOD_GROUPS.map((group) => {
              const isSelected = selectedBloodGroup === group;
              return (
                <Pressable
                  key={group}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => setSelectedBloodGroup(group)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <AppText style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {formatBloodGroup(group)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Units needed */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.fieldLabel}>Units needed</AppText>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepperButton}
              onPress={handleDecrement}
              accessibilityRole="button"
              accessibilityLabel="Fewer units"
            >
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Path d="M5 12h14" />
              </Svg>
            </Pressable>
            <View style={styles.stepperValue}>
              <AppText style={styles.stepperNumber}>{units}</AppText>
              <AppText style={styles.stepperLabel}>{units === 1 ? 'unit' : 'units'}</AppText>
            </View>
            <Pressable
              style={styles.stepperButton}
              onPress={handleIncrement}
              accessibilityRole="button"
              accessibilityLabel="More units"
            >
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Path d="M12 5v14M5 12h14" />
              </Svg>
            </Pressable>
          </View>
        </View>

        {/* Search near */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.fieldLabel}>Search near</AppText>
          <View style={styles.segmentedControl}>
            <Pressable
              style={[styles.segment, locationMode === 'current' && styles.segmentSelected]}
              onPress={() => setLocationMode('current')}
              accessibilityRole="button"
              accessibilityState={{ selected: locationMode === 'current' }}
            >
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={locationMode === 'current' ? '#172B4D' : '#64748B'} strokeWidth={1.8}>
                <Circle cx="12" cy="12" r="7" />
                <Circle cx="12" cy="12" r="2.5" />
              </Svg>
              <AppText style={[styles.segmentText, locationMode === 'current' && styles.segmentTextSelected]}>
                Current location
              </AppText>
            </Pressable>
            <Pressable
              style={[styles.segment, locationMode === 'manual' && styles.segmentSelected]}
              onPress={() => setLocationMode('manual')}
              accessibilityRole="button"
              accessibilityState={{ selected: locationMode === 'manual' }}
            >
              <AppText style={[styles.segmentText, locationMode === 'manual' && styles.segmentTextSelected]}>
                Choose area
              </AppText>
            </Pressable>
          </View>

          {/* Current location detected card */}
          {locationMode === 'current' && (
            <View style={styles.locationCard}>
              <View style={styles.locationIcon}>
                {isLoadingLocation ? (
                  <ActivityIndicator size="small" color="#D62839" />
                ) : (
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#D62839" strokeWidth={1.8}>
                    <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                    <Circle cx="12" cy="10" r="2.5" />
                  </Svg>
                )}
              </View>
              <View style={styles.locationInfo}>
                {isLoadingLocation ? (
                  <>
                    <AppText style={styles.locationTitle}>Getting location...</AppText>
                    <AppText style={styles.locationSubtext}>Please wait</AppText>
                  </>
                ) : locationStatus === 'denied' ? (
                  <>
                    <AppText style={styles.locationTitle}>Location denied</AppText>
                    <AppText style={styles.locationSubtext}>Enable in settings</AppText>
                  </>
                ) : locationError ? (
                  <>
                    <AppText style={styles.locationTitle}>Location unavailable</AppText>
                    <AppText style={styles.locationSubtext}>Tap to retry</AppText>
                  </>
                ) : location ? (
                  <>
                    <AppText style={styles.locationTitle}>{formatLocationDisplay(location)}</AppText>
                    <AppText style={styles.locationSubtext}>Detected just now</AppText>
                  </>
                ) : (
                  <>
                    <AppText style={styles.locationTitle}>Tap to detect</AppText>
                    <AppText style={styles.locationSubtext}>Location required</AppText>
                  </>
                )}
              </View>
              {location ? (
                <Pressable
                  style={styles.changeButton}
                  onPress={() => setLocationMode('manual')}
                  accessibilityRole="button"
                >
                  <AppText style={styles.changeButtonText}>Change</AppText>
                </Pressable>
              ) : !isLoadingLocation ? (
                <Pressable
                  style={styles.changeButton}
                  onPress={() => void requestLocation()}
                  accessibilityRole="button"
                >
                  <AppText style={styles.changeButtonText}>Detect</AppText>
                </Pressable>
              ) : null}
            </View>
          )}

          {/* Manual location input */}
          {locationMode === 'manual' && (
            <View style={styles.manualLocationContainer}>
              <View style={styles.searchInput}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Circle cx="11" cy="11" r="7" />
                  <Path d="m20 20-3.5-3.5" />
                </Svg>
                <TextInput
                  style={styles.searchInputText}
                  placeholder="Search area, hospital or address"
                  placeholderTextColor="#9CA3AF"
                  defaultValue="Panthapath"
                />
              </View>

              {/* Search suggestions */}
              <View style={styles.suggestionsList}>
                <Pressable style={styles.suggestionItem} accessibilityRole="button">
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                  </Svg>
                  <AppText style={styles.suggestionText}>
                    <AppText style={styles.suggestionTextBold}>Panthapath</AppText>, Dhaka
                  </AppText>
                </Pressable>
                <Pressable style={[styles.suggestionItem, { borderBottomWidth: 0 }]} accessibilityRole="button">
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Rect x="4" y="3" width="16" height="18" rx="2" />
                    <Path d="M12 7v6M9 10h6" />
                  </Svg>
                  <AppText style={styles.suggestionText}>
                    Square Hospital, <AppText style={styles.suggestionTextBold}>Panthapath</AppText>
                  </AppText>
                </Pressable>
              </View>

              {/* District, City, Area fields */}
              <View style={styles.locationFields}>
                <View style={styles.locationFieldInput}>
                  <AppText style={styles.locationFieldText}>Dhaka</AppText>
                </View>
                <View style={styles.locationFieldInput}>
                  <AppText style={styles.locationFieldText}>Dhaka</AppText>
                </View>
                <View style={styles.locationFieldInput}>
                  <AppText style={styles.locationFieldText}>Kalabagan</AppText>
                </View>
              </View>
              <AppText style={styles.helpText}>District · City · Area</AppText>
            </View>
          )}
        </View>

        {/* Search radius */}
        <View style={styles.fieldContainer}>
          <View style={styles.fieldHeader}>
            <AppText style={styles.fieldLabel}>Search radius</AppText>
            <AppText style={styles.radiusValue}>{selectedRadius === 'Custom' ? '15 km' : selectedRadius}</AppText>
          </View>
          <View style={styles.pillContainer}>
            {radii.map((radius) => {
              const isSelected = selectedRadius === radius;
              return (
                <Pressable
                  key={radius}
                  style={[styles.pill, isSelected && styles.pillSelected]}
                  onPress={() => setSelectedRadius(radius)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <AppText style={[styles.pillText, isSelected && styles.pillTextSelected]}>
                    {radius}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Advanced filters accordion */}
        <View style={styles.advancedCard}>
          <Pressable
            style={styles.advancedHeader}
            onPress={() => setAdvancedOpen(!advancedOpen)}
            accessibilityRole="button"
            accessibilityState={{ expanded: advancedOpen }}
          >
            <View style={styles.advancedHeaderLeft}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Path d="M3 5h18M6 12h12M10 19h4" />
              </Svg>
              <AppText style={styles.advancedTitle}>Advanced filters</AppText>
              <View style={styles.filterCount}>
                <AppText style={styles.filterCountText}>2</AppText>
              </View>
            </View>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
              <Path d={advancedOpen ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'} />
            </Svg>
          </Pressable>

          {advancedOpen && (
            <View style={styles.advancedContent}>
              {/* Toggle filters */}
              <View style={styles.toggleRow}>
                <AppText style={styles.toggleLabel}>Available donors only</AppText>
                <Pressable
                  style={[styles.toggle, availableOnly && styles.toggleOn]}
                  onPress={() => setAvailableOnly(!availableOnly)}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: availableOnly }}
                >
                  <View style={[styles.toggleThumb, availableOnly && styles.toggleThumbOn]} />
                </Pressable>
              </View>

              <View style={styles.toggleRow}>
                <AppText style={styles.toggleLabel}>Likely eligible (last donation 4+ months)</AppText>
                <Pressable
                  style={[styles.toggle, likelyEligible && styles.toggleOn]}
                  onPress={() => setLikelyEligible(!likelyEligible)}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: likelyEligible }}
                >
                  <View style={[styles.toggleThumb, likelyEligible && styles.toggleThumbOn]} />
                </Pressable>
              </View>

              <View style={styles.toggleRow}>
                <AppText style={styles.toggleLabel}>Verified donors only</AppText>
                <Pressable
                  style={[styles.toggle, verifiedOnly && styles.toggleOn]}
                  onPress={() => setVerifiedOnly(!verifiedOnly)}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: verifiedOnly }}
                >
                  <View style={[styles.toggleThumb, verifiedOnly && styles.toggleThumbOn]} />
                </Pressable>
              </View>

              <View style={styles.toggleRow}>
                <AppText style={styles.toggleLabel}>Include compatible groups</AppText>
                <Pressable
                  style={[styles.toggle, compatibleGroups && styles.toggleOn]}
                  onPress={() => setCompatibleGroups(!compatibleGroups)}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: compatibleGroups }}
                >
                  <View style={[styles.toggleThumb, compatibleGroups && styles.toggleThumbOn]} />
                </Pressable>
              </View>

              {/* Date and Hospital pickers */}
              <View style={styles.pickerRow}>
                <View style={[styles.pickerField, { flex: 1 }]}>
                  <AppText style={styles.pickerLabel}>Preferred date</AppText>
                  <Pressable style={styles.pickerInput} accessibilityRole="button">
                    <AppText style={styles.pickerValue}>Today</AppText>
                  </Pressable>
                </View>
                <View style={[styles.pickerField, { flex: 1 }]}>
                  <AppText style={styles.pickerLabel}>Hospital</AppText>
                  <Pressable style={styles.pickerInput} accessibilityRole="button">
                    <AppText style={styles.pickerValuePlaceholder}>Any</AppText>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Action buttons */}
        <View style={styles.buttonRow}>
          <Pressable
            style={styles.resetButton}
            onPress={handleReset}
            accessibilityRole="button"
          >
            <AppText style={styles.resetButtonText}>Reset</AppText>
          </Pressable>
          <Pressable
            style={[styles.searchButton, (!location && locationMode === 'current') && styles.searchButtonDisabled]}
            onPress={handleSearch}
            disabled={isLoadingLocation}
            accessibilityRole="button"
          >
            {isLoadingLocation ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                  <Circle cx="11" cy="11" r="7" />
                  <Path d="m20 20-3.5-3.5" />
                </Svg>
                <AppText style={styles.searchButtonText}>
                  {!location && locationMode === 'current'
                    ? 'Get location first'
                    : `Find ${formatBloodGroup(selectedBloodGroup)} donors`}
                </AppText>
              </>
            )}
          </Pressable>
        </View>

        {/* Privacy notice */}
        <AppText style={styles.privacyNotice}>
          Donor phone numbers and addresses are never shown in results.
        </AppText>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  requestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
  },
  requestBannerText: {
    flex: 1,
    fontSize: 14,
    color: colors.navy,
  },
  requestBannerAction: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    minHeight: 64,
  },
  headerTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: colors.navy,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDotText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.surface,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 22,
  },
  fieldContainer: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  required: {
    color: '#D62839',
    fontWeight: '700',
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flex: 1,
    minWidth: '22%',
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: '#D62839',
    borderColor: '#D62839',
  },
  chipText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.navy,
  },
  chipTextSelected: {
    color: colors.surface,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 20,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 8,
  },
  stepperNumber: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 20,
    color: colors.navy,
  },
  stepperLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#EEF2F6',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentSelected: {
    backgroundColor: colors.surface,
    shadowColor: 'rgba(15,23,42,0.1)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  segmentTextSelected: {
    color: colors.navy,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  locationIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationInfo: {
    flex: 1,
    gap: 2,
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  locationSubtext: {
    fontSize: 12,
    color: '#64748B',
  },
  changeButton: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D62839',
  },
  manualLocationContainer: {
    gap: 10,
  },
  searchInput: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#D62839',
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInputText: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: 'Inter_400Regular',
  },
  suggestionsList: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    minHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  suggestionText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  suggestionTextBold: {
    fontWeight: '700',
  },
  locationFields: {
    flexDirection: 'row',
    gap: 8,
  },
  locationFieldInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationFieldText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  helpText: {
    fontSize: 12,
    color: '#64748B',
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  radiusValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D62839',
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  pillTextSelected: {
    color: colors.surface,
  },
  advancedCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  advancedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  advancedHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  advancedTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  filterCount: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#E8EDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  advancedContent: {
    gap: 14,
    padding: 16,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  toggleLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    padding: 2,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: '#2E9D65',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: colors.surface,
    transform: [{ translateX: 0 }],
  },
  toggleThumbOn: {
    transform: [{ translateX: 20 }],
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pickerField: {
    gap: 6,
  },
  pickerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pickerInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  pickerValue: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  pickerValuePlaceholder: {
    fontSize: 14,
    color: '#64748B',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  resetButton: {
    height: 52,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  searchButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#D62839',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  privacyNotice: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
  },
});
