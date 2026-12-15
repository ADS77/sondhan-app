import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { BLOOD_GROUP_OPTIONS } from '@/features/profile/blood-group';
import { useProfileEdit, useLocationUpdate } from '@/features/profile/use-profile-edit';
import { useLocation } from '@/hooks/use-location';
import { useSessionStore } from '@/stores/session-store';
import type { BloodGroup } from '@/types/domain';
import { colors } from '@/theme';

/**
 * 29 Edit Profile Screen
 * Design reference: EditProfile.dc.html
 *
 * Form to edit user profile with name, blood group selection, and location.
 */

/** Get initials from name */
function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.[0] ?? '';
  const last = lastName?.[0] ?? '';
  return (first + last).toUpperCase() || '??';
}

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const profile = useSessionStore((state) => state.profile);
  const profileEditMutation = useProfileEdit();
  const locationUpdateMutation = useLocationUpdate();
  const { location, requestLocation, isLoading: isLocationLoading } = useLocation(false);

  // Form state - initialize from profile
  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [lastName, setLastName] = useState(profile?.lastName ?? '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(profile?.bloodGroup ?? 'UNKNOWN');
  const [address, setAddress] = useState(profile?.location?.address ?? '');

  // Track if blood group changed from original
  const originalBloodGroup = profile?.bloodGroup ?? 'UNKNOWN';
  const bloodGroupChanged = bloodGroup !== originalBloodGroup;

  // Location display
  const city = location?.city ?? profile?.location?.city ?? '';
  const district = location?.district ?? profile?.location?.district ?? '';

  const initials = getInitials(firstName, lastName);
  const isSaving = profileEditMutation.isPending || locationUpdateMutation.isPending;

  // Sync form state when profile changes
  useEffect(() => {
    if (!profile) return;

    // Defer state updates to avoid calling setState synchronously in effect
    const timeoutId = setTimeout(() => {
      setFirstName(profile.firstName ?? '');
      setLastName(profile.lastName ?? '');
      setBloodGroup(profile.bloodGroup ?? 'UNKNOWN');
      setAddress(profile.location?.address ?? '');
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [profile]);

  const handleSave = useCallback(async () => {
    if (!firstName.trim()) {
      Alert.alert('Required', 'Please enter your first name.');
      return;
    }

    try {
      // Update profile
      await profileEditMutation.mutateAsync({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        bloodGroup: bloodGroup,
        geoLocation: {
          address: address.trim() || undefined,
          city: city || undefined,
          district: district || undefined,
          latitude: location?.latitude,
          longitude: location?.longitude,
        },
      });

      // If we have new location coordinates, update them
      if (location?.latitude && location?.longitude) {
        await locationUpdateMutation.mutateAsync({
          latitude: location.latitude,
          longitude: location.longitude,
        });
      }

      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    }
  }, [
    firstName,
    lastName,
    bloodGroup,
    address,
    city,
    district,
    location,
    profileEditMutation,
    locationUpdateMutation,
    router,
  ]);

  const handleUpdateLocation = useCallback(async () => {
    await requestLocation();
  }, [requestLocation]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.closeButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M18 6 6 18M6 6l12 12" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Edit profile</AppText>
        <Pressable
          onPress={handleSave}
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          accessibilityRole="button"
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={colors.surface} />
          ) : (
            <AppText style={styles.saveButtonText}>Save</AppText>
          )}
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Avatar section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatar}>
              <AppText style={styles.avatarText}>{initials}</AppText>
            </View>
          </View>

          {/* First name */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>
              First name <AppText style={styles.required}>*</AppText>
            </AppText>
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First name"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="words"
            />
          </View>

          {/* Last name */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>Last name</AppText>
            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last name"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="words"
            />
          </View>

          {/* Phone number (read-only) */}
          {profile?.phone && (
            <View style={styles.field}>
              <AppText style={styles.fieldLabel}>Phone number</AppText>
              <View style={styles.staticField}>
                <AppText style={styles.staticFieldText}>{profile.phone}</AppText>
              </View>
              <AppText style={styles.fieldHelp}>
                Contact support to change your phone number.
              </AppText>
            </View>
          )}

          {/* Email (read-only) */}
          {profile?.email && (
            <View style={styles.field}>
              <AppText style={styles.fieldLabel}>Email</AppText>
              <View style={styles.staticField}>
                <AppText style={styles.staticFieldText}>{profile.email}</AppText>
              </View>
            </View>
          )}

          {/* Blood group */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>
              Blood group <AppText style={styles.required}>*</AppText>
            </AppText>
            <View style={styles.bloodGroupGrid}>
              {BLOOD_GROUP_OPTIONS.map((option) => (
                <Pressable
                  key={option.value}
                  style={[styles.bloodGroupChip, bloodGroup === option.value && styles.bloodGroupChipActive]}
                  onPress={() => setBloodGroup(option.value)}
                  accessibilityRole="button"
                >
                  <AppText
                    style={[
                      styles.bloodGroupChipText,
                      bloodGroup === option.value && styles.bloodGroupChipTextActive,
                    ]}
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              ))}
            </View>
            {bloodGroupChanged && (
              <AppText style={styles.warningText}>
                Changing your blood group resets verification until a donation is confirmed.
              </AppText>
            )}
          </View>

          {/* Location */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>Location</AppText>
            <View style={styles.locationGrid}>
              <View style={styles.locationField}>
                <AppText style={styles.locationLabel}>City</AppText>
                <AppText style={styles.locationValue}>{city || 'Not set'}</AppText>
              </View>
              <View style={styles.locationField}>
                <AppText style={styles.locationLabel}>District</AppText>
                <AppText style={styles.locationValue}>{district || 'Not set'}</AppText>
              </View>
            </View>
          </View>

          {/* Update location button */}
          <Pressable
            style={styles.locationButton}
            onPress={handleUpdateLocation}
            disabled={isLocationLoading}
            accessibilityRole="button"
          >
            {isLocationLoading ? (
              <ActivityIndicator size="small" color={colors.navy} />
            ) : (
              <>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Circle cx="12" cy="12" r="7" />
                  <Circle cx="12" cy="12" r="2.5" />
                </Svg>
                <AppText style={styles.locationButtonText}>Update from current location</AppText>
              </>
            )}
          </Pressable>

          {/* Address */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>
              Address <AppText style={styles.optional}>(optional · private)</AppText>
            </AppText>
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Street address"
              placeholderTextColor={colors.textSecondary}
            />
            <AppText style={styles.fieldHelp}>
              Your exact address is private and not shown to others.
            </AppText>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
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
  closeButton: {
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
  saveButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.primary,
    minWidth: 60,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 18,
  },
  avatarSection: {
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: '#B01E2E',
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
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
  fieldHelp: {
    fontSize: 12,
    color: colors.textSecondary,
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
  staticField: {
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
  },
  staticFieldText: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodGroupChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  bloodGroupChipActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF7F8',
  },
  bloodGroupChipText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  bloodGroupChipTextActive: {
    color: colors.primary,
  },
  warningText: {
    fontSize: 13,
    color: '#D97706',
  },
  locationGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  locationField: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  locationLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  locationValue: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.navy,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 8,
  },
  locationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
});
