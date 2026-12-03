import { Link, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

/**
 * 02 Welcome Screen
 * Design reference: Welcome.dc.html
 *
 * First onboarding screen introducing the app to new users.
 * Shows illustration and primary value proposition.
 */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Skip button */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.push('/login' as any)}
          style={styles.skipButton}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
        >
          <AppText style={styles.skipText}>Skip</AppText>
        </Pressable>
      </View>

      {/* Illustration area */}
      <View style={styles.illustrationContainer}>
        {/* Dashed circle background */}
        <View style={styles.dashedCircle} />

        {/* Pink circle */}
        <View style={styles.pinkCircle} />

        {/* Center icon container */}
        <View style={styles.centerIcon}>
          <Svg width={52} height={52} viewBox="0 0 48 48" accessibilityLabel="Blood drop">
            <Path
              d="M24 3C24 3 8 20 8 30.5a16 16 0 0 0 32 0C40 20 24 3 24 3z"
              fill="#D62839"
            />
            <Path
              d="M24 39s-7-4-7-9a3.6 3.6 0 0 1 7-1.4A3.6 3.6 0 0 1 31 30c0 5-7 9-7 9z"
              fill="#fff"
            />
          </Svg>
        </View>

        {/* Donor avatars - positioned absolutely */}
        <View style={styles.avatar1}>
          <View style={styles.avatarChip}>
            <View style={styles.avatarCircle}>
              <AppText style={styles.avatarText}>RH</AppText>
            </View>
            <View style={styles.bloodBadgeSm}>
              <AppText style={styles.bloodBadgeText}>O+</AppText>
            </View>
          </View>
        </View>

        <View style={styles.avatar2}>
          <View style={styles.avatarChip}>
            <View style={[styles.avatarCircle, styles.avatarAnon]}>
              <AppText style={styles.avatarAnonText}>#48</AppText>
            </View>
            <View style={styles.bloodBadgeSm}>
              <AppText style={styles.bloodBadgeText}>A−</AppText>
            </View>
          </View>
        </View>

        <View style={styles.avatar3}>
          <View style={styles.avatarChip}>
            <View style={[styles.avatarCircle, styles.avatarGreen]}>
              <AppText style={styles.avatarGreenText}>SI</AppText>
            </View>
            <View style={styles.bloodBadgeSm}>
              <AppText style={styles.bloodBadgeText}>B+</AppText>
            </View>
          </View>
        </View>

        <View style={styles.avatar4}>
          <View style={styles.privacyCard}>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={1.8}>
              <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
              <Path d="m9 12 2 2 4-4" />
            </Svg>
            <AppText style={styles.privacyText}>Contact stays private</AppText>
          </View>
        </View>
      </View>

      {/* Content section */}
      <View style={styles.content}>
        {/* Page indicator */}
        <View style={styles.pageIndicator}>
          <View style={styles.dotActive} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        {/* Title */}
        <AppText style={styles.title}>
          Blood, found nearby — when it matters most.
        </AppText>

        {/* Description */}
        <AppText style={styles.description}>
          Sondhan connects patients' families with voluntary donors close by. Your phone
          number and address stay hidden until you choose to share them.
        </AppText>

        <View style={{ flex: 1 }} />

        {/* CTA buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push('/register' as any)}
            accessibilityRole="button"
            accessibilityLabel="Get started"
          >
            <AppText style={styles.primaryButtonText}>Get started</AppText>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push('/login' as any)}
            accessibilityRole="button"
            accessibilityLabel="I already have an account"
          >
            <AppText style={styles.secondaryButtonText}>I already have an account</AppText>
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
    justifyContent: 'flex-end',
    padding: 16,
    paddingTop: 16,
    paddingRight: 20,
  },
  skipButton: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  illustrationContainer: {
    height: 380,
    marginHorizontal: 20,
    marginTop: 8,
    borderRadius: 28,
    backgroundColor: '#F8FAFC',
    position: 'relative',
    overflow: 'hidden',
  },
  dashedCircle: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 300,
    height: 300,
    marginLeft: -150,
    marginTop: -150,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#F3B5BC',
    borderStyle: 'dashed',
  },
  pinkCircle: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 190,
    height: 190,
    marginLeft: -95,
    marginTop: -95,
    borderRadius: 999,
    backgroundColor: '#FDECEE',
  },
  centerIcon: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 96,
    height: 96,
    marginLeft: -48,
    marginTop: -48,
    borderRadius: 999,
    backgroundColor: colors.surface,
    shadowColor: 'rgba(214,40,57,0.2)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 12,
    borderRadius: 999,
    shadowColor: 'rgba(15,23,42,0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#E8EDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
  avatarAnon: {
    backgroundColor: '#F1F5F9',
  },
  avatarAnonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  avatarGreen: {
    backgroundColor: '#E6F5ED',
  },
  avatarGreenText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E7A4C',
  },
  bloodBadgeSm: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodBadgeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 13,
    color: '#D62839',
  },
  avatar1: {
    position: 'absolute',
    left: 22,
    top: 48,
  },
  avatar2: {
    position: 'absolute',
    right: 18,
    top: 92,
  },
  avatar3: {
    position: 'absolute',
    left: 30,
    bottom: 60,
  },
  avatar4: {
    position: 'absolute',
    right: 26,
    bottom: 36,
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    shadowColor: 'rgba(15,23,42,0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  privacyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 36,
    gap: 14,
  },
  pageIndicator: {
    flexDirection: 'row',
    gap: 6,
  },
  dotActive: {
    width: 22,
    height: 6,
    borderRadius: 99,
    backgroundColor: '#D62839',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: '#E5E7EB',
  },
  title: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.02 * 30,
    color: colors.navy,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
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
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
});
