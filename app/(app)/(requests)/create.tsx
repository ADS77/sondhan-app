import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { getHospitalError, HOSPITAL_MAX_LENGTH, INSTRUCTIONS_MAX_LENGTH, PATIENT_NAME_MAX_LENGTH } from '@/features/requests/request-details';
import { AppText } from '@/components/ui';
import { BLOOD_GROUP_OPTIONS } from '@/features/profile/blood-group';
import { useLocation } from '@/hooks/use-location';
import { getLatestNeededBy, getNeededByError } from '@/features/requests/request-rules';
import { useSessionStore } from '@/stores/session-store';
import type { BloodGroup } from '@/types/domain';
import { colors } from '@/theme';

/**
 * 13 Create Request Screen
 * Design reference: CreateRequest.dc.html
 *
 * Comprehensive blood request form with urgency, blood details, location, and privacy settings.
 */

type UrgencyType = 'CRITICAL' | 'URGENT' | 'ROUTINE';

const URGENCIES: { value: UrgencyType; label: string; subtitle: string }[] = [
  { value: 'CRITICAL', label: 'Emergency', subtitle: 'Within hours' },
  { value: 'URGENT', label: 'Within 24 h', subtitle: 'Today/tomorrow' },
  { value: 'ROUTINE', label: 'Scheduled', subtitle: 'Planned date' },
];

export default function CreateRequestScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const profile = useSessionStore((state) => state.profile);
  const { location, requestLocation, isLoading: isLocationLoading } = useLocation(false);

  // Form state
  const [urgency, setUrgency] = useState<UrgencyType>('CRITICAL');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O_NEGATIVE');
  const [units, setUnits] = useState(2);
  const [patientName, setPatientName] = useState('');
  const [hospital, setHospital] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [message, setMessage] = useState('');
  const [visibility, setVisibility] = useState<'all' | 'selected'>('all');
  const [showDraftSaved, setShowDraftSaved] = useState(false);

  // Date/Time state - default to now + 4 hours for CRITICAL/URGENT, +24h for ROUTINE
  const getDefaultDateTime = () => {
    const now = new Date();
    if (urgency === 'ROUTINE') {
      now.setDate(now.getDate() + 1);
    } else {
      now.setHours(now.getHours() + 4);
    }
    return now;
  };
  const [neededByDate, setNeededByDate] = useState<Date>(getDefaultDateTime);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Update default date when urgency changes
  useEffect(() => {
    // Defer state update to avoid calling setState synchronously in effect
    const timeoutId = setTimeout(() => {
      setNeededByDate(getDefaultDateTime());
    }, 0);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urgency]);

  // Location from device or profile
  const latitude = location?.latitude ?? profile?.location?.latitude ?? 23.7465;
  const longitude = location?.longitude ?? profile?.location?.longitude ?? 90.3760;

  // Initialize location from profile
  useEffect(() => {
    if (!profile?.location) return;

    // Defer state updates to avoid calling setState synchronously in effect
    const timeoutId = setTimeout(() => {
      setCity(profile.location?.city ?? '');
      setDistrict(profile.location?.district ?? '');
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [profile]);

  // Update location when device location changes
  useEffect(() => {
    if (!location) return;

    // Defer state updates to avoid calling setState synchronously in effect
    const timeoutId = setTimeout(() => {
      setCity((prev) => location.city ?? prev);
      setDistrict((prev) => location.district ?? prev);
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [location]);

  // Format date for display
  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) {
      return `Today, ${date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}`;
    }
    if (isTomorrow) {
      return `Tomorrow, ${date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}`;
    }
    return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  // Format time for display
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const newDate = new Date(neededByDate);
      newDate.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setNeededByDate(newDate);
    }
  };

  const handleTimeChange = (_event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const newDate = new Date(neededByDate);
      newDate.setHours(selectedTime.getHours(), selectedTime.getMinutes());
      setNeededByDate(newDate);
    }
  };

  const handleSaveDraft = () => {
    setShowDraftSaved(true);
    setTimeout(() => setShowDraftSaved(false), 2200);
  };

  const handleReview = () => {
    // Validate required fields before proceeding
    if (!city || city.trim() === '') {
      Alert.alert('Missing Location', 'Please enter or select a city for the blood request.');
      return;
    }

    const hospitalError = getHospitalError(hospital);
    if (hospitalError) {
      Alert.alert('Missing hospital', hospitalError);
      return;
    }

    const neededByError = getNeededByError(neededByDate);
    if (neededByError) {
      Alert.alert('Check the date', neededByError);
      return;
    }

    // Navigate to review screen with form data
    router.push({
      pathname: '/(requests)/review',
      params: {
        bloodGroup,
        units: units.toString(),
        urgency,
        hospital,
        city: city.trim(),
        district: district?.trim() || '',
        address: address?.trim() || '',
        instructions,
        message,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        patientName,
        neededByDate: neededByDate.toISOString(),
      },
    } as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.closeButton}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M18 6 6 18M6 6l12 12" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Request blood</AppText>
        <Pressable
          style={styles.saveDraftButton}
          onPress={handleSaveDraft}
          accessibilityRole="button"
        >
          <AppText style={styles.saveDraftText}>{showDraftSaved ? 'Saved' : 'Save draft'}</AppText>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Required notice */}
          <AppText style={styles.notice}>
            <AppText style={styles.noticeRequired}>*</AppText> Required. Patient details are optional and
            only shared with donors who accept.
          </AppText>

          {/* Urgency selector */}
          <View style={styles.field}>
            <AppText style={styles.label}>
              How urgent is it? <AppText style={styles.required}>*</AppText>
            </AppText>
            <View style={styles.urgencyGrid}>
              {URGENCIES.map((item) => (
                <Pressable
                  key={item.value}
                  style={[
                    styles.urgencyChip,
                    urgency === item.value && styles.urgencyChipSelected,
                    urgency === item.value &&
                      item.value === 'CRITICAL' &&
                      styles.urgencyChipEmergency,
                  ]}
                  onPress={() => setUrgency(item.value as any)}
                  accessibilityRole="button"
                >
                  <AppText
                    style={[
                      styles.urgencyLabel,
                      urgency === item.value && styles.urgencyLabelSelected,
                    ]}
                  >
                    {item.label}
                  </AppText>
                  <AppText
                    style={[
                      styles.urgencySubtitle,
                      urgency === item.value && styles.urgencySubtitleSelected,
                    ]}
                  >
                    {item.subtitle}
                  </AppText>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Section 1: Blood needed */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionNumber}>
                <AppText style={styles.sectionNumberText}>1</AppText>
              </View>
              <AppText style={styles.sectionTitle}>Blood needed</AppText>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>
                Blood group <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.bloodGroupGrid}>
                {BLOOD_GROUP_OPTIONS.map((option) => (
                  <Pressable
                    key={option.value}
                    style={[styles.chip, bloodGroup === option.value && styles.chipSelected]}
                    onPress={() => setBloodGroup(option.value)}
                    accessibilityRole="button"
                  >
                    <AppText style={[styles.chipText, bloodGroup === option.value && styles.chipTextSelected]}>
                      {option.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>
                Units (bags) <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.stepper}>
                <Pressable
                  style={styles.stepperButton}
                  onPress={() => setUnits(Math.max(1, units - 1))}
                  accessibilityRole="button"
                  accessibilityLabel="Fewer"
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Path d="M5 12h14" />
                  </Svg>
                </Pressable>
                <AppText style={styles.stepperValue}>{units}</AppText>
                <Pressable
                  style={styles.stepperButton}
                  onPress={() => setUnits(Math.min(10, units + 1))}
                  accessibilityRole="button"
                  accessibilityLabel="More"
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Path d="M12 5v14M5 12h14" />
                  </Svg>
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>
                Patient name <AppText style={styles.optional}>(optional)</AppText>
              </AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g. Mr. Karim"
                value={patientName}
                onChangeText={setPatientName}
                maxLength={PATIENT_NAME_MAX_LENGTH}
                placeholderTextColor="#94A3B8"
              />
              <AppText style={styles.helpText}>Hidden until a donor accepts.</AppText>
            </View>
          </View>

          {/* Section 2: When */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionNumber}>
                <AppText style={styles.sectionNumberText}>2</AppText>
              </View>
              <AppText style={styles.sectionTitle}>When</AppText>
            </View>

            <View style={styles.twoColumnGrid}>
              <View style={[styles.field, { flex: 1 }]}>
                <AppText style={styles.label}>
                  Date <AppText style={styles.required}>*</AppText>
                </AppText>
                <Pressable
                  style={styles.inputLike}
                  onPress={() => setShowDatePicker(true)}
                  accessibilityRole="button"
                >
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Rect x="3" y="4" width="18" height="18" rx="2" />
                    <Path d="M16 2v4M8 2v4M3 10h18" />
                  </Svg>
                  <AppText style={styles.inputLikeText}>{formatDate(neededByDate)}</AppText>
                </Pressable>
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <AppText style={styles.label}>
                  Time <AppText style={styles.required}>*</AppText>
                </AppText>
                <Pressable
                  style={styles.inputLike}
                  onPress={() => setShowTimePicker(true)}
                  accessibilityRole="button"
                >
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M12 7v5l3 2" />
                  </Svg>
                  <AppText style={styles.inputLikeText}>{formatTime(neededByDate)}</AppText>
                </Pressable>
              </View>
            </View>

            {/* Date Picker */}
            {showDatePicker && (
              <DateTimePicker
                value={neededByDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                minimumDate={new Date()}
                maximumDate={getLatestNeededBy()}
              />
            )}

            {/* Time Picker */}
            {showTimePicker && (
              <DateTimePicker
                value={neededByDate}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleTimeChange}
              />
            )}
          </View>

          {/* Section 3: Hospital & location */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionNumber}>
                <AppText style={styles.sectionNumberText}>3</AppText>
              </View>
              <AppText style={styles.sectionTitle}>Hospital & location</AppText>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>
                Hospital / clinic name <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.inputWithIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Rect x="4" y="3" width="16" height="18" rx="2" />
                  <Path d="M12 7v6M9 10h6M10 21v-4h4v4" />
                </Svg>
                <TextInput
                  style={styles.inputWithIconText}
                  placeholder="e.g. Square Hospital Ltd."
                  value={hospital}
                  onChangeText={setHospital}
                  maxLength={HOSPITAL_MAX_LENGTH}
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>
                Address <AppText style={styles.optional}>(optional)</AppText>
              </AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g. 18/F Bir Uttam Qazi Nuruzzaman Sarak"
                value={address}
                onChangeText={setAddress}
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Map preview */}
            <View style={styles.mapContainer}>
              <View style={styles.mapGrid} />
              <View style={styles.mapPin}>
                <Svg width={36} height={36} viewBox="0 0 24 24" fill={colors.primary}>
                  <Path d="M12 22s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 15.8 12 22 12 22z" />
                  <Circle cx="12" cy="10.5" r="2.6" fill="#fff" />
                </Svg>
              </View>
              <View style={styles.mapAdjustButton}>
                <AppText style={styles.mapAdjustButtonText}>Adjust pin</AppText>
              </View>
            </View>

            <View style={styles.twoColumnGrid}>
              <Pressable
                style={styles.secondaryButton}
                onPress={requestLocation}
                disabled={isLocationLoading}
                accessibilityRole="button"
              >
                {isLocationLoading ? (
                  <ActivityIndicator size="small" color={colors.navy} />
                ) : (
                  <>
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                      <Circle cx="12" cy="12" r="7" />
                      <Circle cx="12" cy="12" r="2.5" />
                    </Svg>
                    <AppText style={styles.secondaryButtonText}>Use current</AppText>
                  </>
                )}
              </Pressable>
              <Pressable style={styles.secondaryButton} accessibilityRole="button">
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" />
                </Svg>
                <AppText style={styles.secondaryButtonText}>Pick on map</AppText>
              </Pressable>
            </View>

            <View style={styles.threeColumnGrid}>
              <View style={styles.field}>
                <AppText style={styles.labelSmall}>
                  District <AppText style={styles.required}>*</AppText>
                </AppText>
                <View style={styles.inputSmall}>
                  <AppText style={styles.inputSmallText}>{district || 'Not set'}</AppText>
                </View>
              </View>
              <View style={styles.field}>
                <AppText style={styles.labelSmall}>
                  City <AppText style={styles.required}>*</AppText>
                </AppText>
                <View style={styles.inputSmall}>
                  <AppText style={styles.inputSmallText}>{city || 'Not set'}</AppText>
                </View>
              </View>
              <View style={styles.field}>
                <AppText style={styles.labelSmall}>Area</AppText>
                <View style={styles.inputSmall}>
                  <AppText style={styles.inputSmallText}>—</AppText>
                </View>
              </View>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>
                Ward / floor / instructions <AppText style={styles.optional}>(optional)</AppText>
              </AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g. ICU, 6th floor — ask at blood bank desk"
                value={instructions}
                onChangeText={setInstructions}
                maxLength={INSTRUCTIONS_MAX_LENGTH}
                placeholderTextColor="#94A3B8"
              />
              <AppText style={styles.helpText}>Hidden until a donor accepts.</AppText>
            </View>
          </View>

          {/* Section 4: Message & privacy */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionNumber}>
                <AppText style={styles.sectionNumberText}>4</AppText>
              </View>
              <AppText style={styles.sectionTitle}>Message & privacy</AppText>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>
                Message to donors <AppText style={styles.optional}>(optional)</AppText>
              </AppText>
              <TextInput
                style={styles.textarea}
                placeholder="Your message..."
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={4}
                maxLength={300}
                placeholderTextColor="#94A3B8"
              />
              <AppText style={[styles.helpText, { textAlign: 'right' }]}>
                {message.length} / 300
              </AppText>
            </View>

            <View style={styles.field}>
              <AppText style={styles.label}>Who can see this request?</AppText>
              <View style={styles.segmentedControl}>
                <Pressable
                  style={[styles.segment, visibility === 'all' && styles.segmentSelected]}
                  onPress={() => setVisibility('all')}
                  accessibilityRole="button"
                >
                  <AppText
                    style={[styles.segmentText, visibility === 'all' && styles.segmentTextSelected]}
                  >
                    Nearby donors
                  </AppText>
                </Pressable>
                <Pressable
                  style={[styles.segment, visibility === 'selected' && styles.segmentSelected]}
                  onPress={() => setVisibility('selected')}
                  accessibilityRole="button"
                >
                  <AppText
                    style={[styles.segmentText, visibility === 'selected' && styles.segmentTextSelected]}
                  >
                    Only donors I pick
                  </AppText>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Review button */}
          <Pressable style={styles.reviewButton} onPress={handleReview} accessibilityRole="button">
            <AppText style={styles.reviewButtonText}>Review request</AppText>
          </Pressable>
        </View>
      </ScrollView>

      {/* Toast notification */}
      {showDraftSaved && (
        <View style={styles.toast}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#7FD6A8" strokeWidth={2.4}>
            <Path d="M5 12l5 5L20 7" />
          </Svg>
          <AppText style={styles.toastText}>Draft saved</AppText>
        </View>
      )}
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
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
    gap: 8,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  saveDraftButton: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveDraftText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 22,
  },
  notice: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  noticeRequired: {
    color: colors.primary,
    fontWeight: '700',
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  labelSmall: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy,
  },
  required: {
    color: colors.primary,
  },
  optional: {
    color: colors.textSecondary,
    fontWeight: '400',
  },
  urgencyGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyChip: {
    flex: 1,
    height: 64,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  urgencyChipSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  urgencyChipEmergency: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  urgencyLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  urgencyLabelSelected: {
    color: colors.surface,
  },
  urgencySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  urgencySubtitleSelected: {
    color: 'rgba(255,255,255,0.8)',
  },
  section: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionNumber: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    width: '22.5%',
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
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
    justifyContent: 'space-between',
    height: 60,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: colors.navy,
  },
  input: {
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 15,
    color: colors.navy,
  },
  inputWithIcon: {
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputWithIconText: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
  },
  inputLike: {
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputLikeFocused: {
    borderColor: colors.navy,
  },
  inputLikeText: {
    fontSize: 15,
    color: colors.navy,
  },
  inputSmall: {
    height: 44,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputSmallText: {
    fontSize: 14,
    color: colors.navy,
  },
  helpText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  threeColumnGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  mapContainer: {
    height: 132,
    borderRadius: 14,
    backgroundColor: '#EEF2F6',
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
    overflow: 'hidden',
  },
  mapGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  mapPin: {
    position: 'absolute',
    left: '50%',
    top: 40,
    transform: [{ translateX: -18 }],
  },
  mapAdjustButton: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  mapAdjustButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.navy,
  },
  secondaryButton: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  textarea: {
    minHeight: 100,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 15,
    color: colors.navy,
    textAlignVertical: 'top',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 2,
    height: 40,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  segmentSelected: {
    backgroundColor: colors.surface,
    shadowColor: 'rgba(15,23,42,0.08)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  segmentTextSelected: {
    color: colors.navy,
    fontWeight: '600',
  },
  reviewButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.navy,
    shadowColor: 'rgba(15,23,42,0.2)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.surface,
  },
});
