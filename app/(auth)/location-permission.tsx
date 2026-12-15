import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 05 Location Permission Screen
 * Design reference: LocationPermission.dc.html
 *
 * Explains location usage and requests permission.
 * Shown after successful registration.
 */
export default function LocationPermissionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleAllowLocation = () => {
    // TODO: Request location permission
    // For now, navigate to donor setup
    router.push('/donor-setup' as any);
  };

  const handleManualEntry = () => {
    // Navigate to donor setup with manual location entry
    router.push('/donor-setup' as any);
  };

  return (
    <View style={styles.container}>
      {/* Back button */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
      </View>

      {/* Map illustration */}
      <View style={styles.mapContainer}>
        {/* Grid background */}
        <View style={styles.gridBackground} />

        {/* White roads/lines */}
        <View style={styles.road1} />
        <View style={styles.road2} />

        {/* Radius circle */}
        <View style={styles.radiusCircle} />

        {/* Location pin */}
        <View style={styles.locationPin}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
            <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
            <Circle cx="12" cy="10" r="2.5" />
          </Svg>
        </View>

        {/* Location label */}
        <View style={styles.locationLabel}>
          <AppText style={styles.locationLabelText}>
            Shown to others as &quot;Dhanmondi · ~2 km&quot;
          </AppText>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <AppText style={styles.title}>Find help closer to you</AppText>

        <AppText style={styles.description}>
          Sondhan uses your location to match nearby donors and requests. Others only ever
          see your area and an approximate distance.
        </AppText>

        {/* Privacy points */}
        <View style={styles.list}>
          <View style={styles.listItem}>
            <View style={styles.iconOk}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4}>
                <Path d="M5 12l5 5L20 7" />
              </Svg>
            </View>
            <AppText style={styles.listItemText}>Area and rounded distance</AppText>
          </View>

          <View style={styles.listItem}>
            <View style={styles.iconRed}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4}>
                <Path d="M18 6 6 18M6 6l12 12" />
              </Svg>
            </View>
            <AppText style={styles.listItemText}>
              Never your exact pin or home address
            </AppText>
          </View>
        </View>

        <View style={{ flex: 1 }} />

        {/* Action buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={styles.primaryButton}
            onPress={handleAllowLocation}
            accessibilityRole="button"
            accessibilityLabel="Allow location access"
          >
            <AppText style={styles.primaryButtonText}>Allow while using the app</AppText>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={handleManualEntry}
            accessibilityRole="button"
            accessibilityLabel="Enter location manually"
          >
            <AppText style={styles.secondaryButtonText}>Enter location manually</AppText>
          </Pressable>
        </View>
      </View>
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
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    minHeight: 64,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    marginHorizontal: 20,
    height: 280,
    borderRadius: 24,
    backgroundColor: '#EEF2F6',
    position: 'relative',
    overflow: 'hidden',
  },
  gridBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#EEF2F6',
  },
  road1: {
    position: 'absolute',
    left: -20,
    top: 150,
    width: 460,
    height: 18,
    backgroundColor: colors.surface,
    transform: [{ rotate: '-12deg' }],
  },
  road2: {
    position: 'absolute',
    left: 210,
    top: -20,
    width: 16,
    height: 340,
    backgroundColor: colors.surface,
    transform: [{ rotate: '8deg' }],
  },
  radiusCircle: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 180,
    height: 180,
    marginLeft: -90,
    marginTop: -90,
    borderRadius: 999,
    backgroundColor: 'rgba(214,40,57,0.10)',
    borderWidth: 2,
    borderColor: 'rgba(214,40,57,0.35)',
  },
  locationPin: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 52,
    height: 52,
    marginLeft: -26,
    marginTop: -26,
    borderRadius: 999,
    backgroundColor: '#D62839',
    borderWidth: 4,
    borderColor: colors.surface,
    shadowColor: 'rgba(214,40,57,0.35)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationLabel: {
    position: 'absolute',
    left: '50%',
    bottom: 20,
    transform: [{ translateX: -105 }], // Approximate center alignment
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    shadowColor: 'rgba(15,23,42,0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
  },
  locationLabelText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.navy,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
    gap: 16,
  },
  title: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 26,
    lineHeight: 32,
    color: colors.navy,
    letterSpacing: -0.01 * 26,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  list: {
    gap: 0,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  iconOk: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#E6F5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconRed: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  buttonContainer: {
    gap: 12,
  },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  secondaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
});
