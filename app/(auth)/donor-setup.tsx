import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors, spacing } from '@/theme';

/**
 * 06 Donor Setup Screen
 * Design reference: DonorSetup.dc.html
 *
 * Optional donor profile configuration after registration.
 * Users can skip and configure later from their profile.
 */
export default function DonorSetupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isAvailable, setIsAvailable] = useState(true);
  const [selectedRadius, setSelectedRadius] = useState('10 km');
  const [contactPreference, setContactPreference] = useState<'chat' | 'phone'>('chat');

  const radii = ['5 km', '10 km', '25 km', '50 km'];

  const handleFinish = () => {
    // TODO: Save donor preferences
    // Navigate to home
    router.replace('/(app)/(home)' as any);
  };

  const handleSkip = () => {
    router.replace('/(app)/(home)' as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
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

        <AppText style={styles.headerTitle}>Donor profile</AppText>

        <Pressable
          onPress={handleSkip}
          style={styles.skipButton}
          accessibilityRole="button"
          accessibilityLabel="Skip for now"
        >
          <AppText style={styles.skipText}>Skip for now</AppText>
        </Pressable>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Introduction */}
        <View>
          <AppText style={styles.title}>Almost done, Farhana</AppText>
          <AppText style={styles.subtitle}>
            Help requesters find you. Everything here can be changed later.
          </AppText>
        </View>

        {/* Blood group card */}
        <View style={styles.card}>
          <View style={styles.bloodBadge}>
            <AppText style={styles.bloodBadgeText}>B+</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.cardTitle}>Blood group</AppText>
            <AppText style={styles.cardSubtitle}>Self-reported · unverified</AppText>
          </View>
          <Pressable accessibilityRole="button">
            <AppText style={styles.linkText}>Change</AppText>
          </Pressable>
        </View>

        {/* Availability card */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={{ flex: 1 }}>
              <AppText style={styles.cardTitle}>Available to donate</AppText>
              <AppText style={styles.cardSubtitle}>
                {isAvailable
                  ? 'You appear in nearby donor searches'
                  : 'Hidden from donor searches'}
              </AppText>
            </View>
            <Pressable
              style={[styles.toggle, isAvailable && styles.toggleOn]}
              onPress={() => setIsAvailable(!isAvailable)}
              accessibilityRole="switch"
              accessibilityState={{ checked: isAvailable }}
              accessibilityLabel="Available to donate"
            >
              <View style={[styles.toggleThumb, isAvailable && styles.toggleThumbOn]} />
            </Pressable>
          </View>

          <View style={styles.divider} />

          {/* Last donation date */}
          <View style={styles.fieldContainer}>
            <AppText style={styles.fieldLabel}>
              Last donation date <AppText style={styles.optional}>(optional)</AppText>
            </AppText>
            <Pressable style={styles.input} accessibilityRole="button">
              <AppText style={styles.inputText}>02 Aug 2026</AppText>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Rect x="3" y="5" width="18" height="16" rx="2" />
                <Path d="M3 10h18M8 3v4M16 3v4" />
              </Svg>
            </Pressable>
          </View>

          {/* Info note */}
          <View style={styles.note}>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8} style={{ marginTop: 2 }}>
              <Circle cx="12" cy="12" r="9" />
              <Path d="M12 11v5M12 8h.01" />
            </Svg>
            <AppText style={styles.noteText}>
              Guidance only: many donors wait about 3–4 months between whole-blood donations.
              Your doctor or the blood bank decides eligibility.
            </AppText>
          </View>
        </View>

        {/* Preferred donation radius */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.fieldLabel}>Preferred donation radius</AppText>
          <View style={styles.pillContainer}>
            {radii.map((radius) => (
              <Pressable
                key={radius}
                style={[styles.pill, selectedRadius === radius && styles.pillSelected]}
                onPress={() => setSelectedRadius(radius)}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedRadius === radius }}
              >
                <AppText
                  style={[
                    styles.pillText,
                    selectedRadius === radius && styles.pillTextSelected,
                  ]}
                >
                  {radius}
                </AppText>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Preferred contact */}
        <View style={styles.fieldContainer}>
          <AppText style={styles.fieldLabel}>Preferred contact after you accept</AppText>
          <View style={styles.list}>
            <Pressable
              style={[styles.listItem, { borderTopWidth: 0 }]}
              onPress={() => setContactPreference('chat')}
              accessibilityRole="radio"
              accessibilityState={{ checked: contactPreference === 'chat' }}
            >
              <View style={styles.listIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                </Svg>
              </View>
              <AppText style={styles.listItemText}>In-app chat only</AppText>
              <View
                style={[
                  styles.radio,
                  contactPreference === 'chat' && styles.radioSelected,
                ]}
              />
            </Pressable>

            <Pressable
              style={[styles.listItem, { borderBottomWidth: 0 }]}
              onPress={() => setContactPreference('phone')}
              accessibilityRole="radio"
              accessibilityState={{ checked: contactPreference === 'phone' }}
            >
              <View style={styles.listIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                </Svg>
              </View>
              <AppText style={styles.listItemText}>Chat, then I may share my phone</AppText>
              <View
                style={[
                  styles.radio,
                  contactPreference === 'phone' && styles.radioSelected,
                ]}
              />
            </Pressable>
          </View>
        </View>

        {/* Quick access list */}
        <View style={styles.list}>
          <Pressable style={styles.listItem} accessibilityRole="button">
            <View style={styles.listIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                <Circle cx="12" cy="10" r="2.5" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.listItemText}>Location</AppText>
              <AppText style={styles.listItemSubtext}>Dhanmondi, Dhaka</AppText>
            </View>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
              <Path d="m9 18 6-6-6-6" />
            </Svg>
          </Pressable>

          <Pressable style={[styles.listItem, { borderBottomWidth: 0 }]} accessibilityRole="button">
            <View style={styles.listIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Path d="M12 5v14M5 12h14" />
              </Svg>
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.listItemText}>Add past donations</AppText>
              <AppText style={styles.listItemSubtext}>Optional · shown as unverified</AppText>
            </View>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
              <Path d="m9 18 6-6-6-6" />
            </Svg>
          </Pressable>
        </View>

        {/* Finish button */}
        <Pressable
          style={styles.finishButton}
          onPress={handleFinish}
          accessibilityRole="button"
          accessibilityLabel="Finish setup"
        >
          <AppText style={styles.finishButtonText}>Finish setup</AppText>
        </Pressable>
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
    gap: 8,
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
  headerTitle: {
    flex: 1,
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: colors.navy,
    textAlign: 'center',
    marginLeft: -44, // Offset back button to center title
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
    color: '#D62839',
  },
  progressContainer: {
    paddingHorizontal: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#D62839',
    borderRadius: 99,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 16,
  },
  title: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 24,
    lineHeight: 30,
    color: colors.navy,
    letterSpacing: -0.01 * 24,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    marginTop: 6,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    shadowColor: 'rgba(15,23,42,0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
    gap: 14,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  bloodBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodBadgeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 20,
    color: '#D62839',
  },
  cardTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D62839',
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    justifyContent: 'center',
    padding: 3,
  },
  toggleOn: {
    backgroundColor: '#2E9D65',
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: colors.surface,
    shadowColor: 'rgba(0,0,0,0.2)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
  },
  toggleThumbOn: {
    transform: [{ translateX: 20 }],
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  fieldContainer: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  optional: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputText: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  note: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#E8EDF5',
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.navy,
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    height: 36,
    paddingHorizontal: 14,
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
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    paddingHorizontal: 16,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemText: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  listItemSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: colors.surface,
  },
  radioSelected: {
    backgroundColor: '#D62839',
    borderColor: '#D62839',
  },
  finishButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  finishButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
});
