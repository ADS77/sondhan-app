import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppHeader, AppText, PrimaryButton, SelectInput } from '@/components/ui';
import { colors, components, radii, shadows, spacing, typography } from '@/theme';

/**
 * 06 Donor Setup Screen
 * Design reference: DonorSetup.dc.html
 *
 * Optional donor profile configuration after registration.
 * Users can skip and configure later from their profile.
 */
export default function DonorSetupScreen() {
  const router = useRouter();
  const [isAvailable, setIsAvailable] = useState(true);
  const [selectedRadius, setSelectedRadius] = useState('10 km');
  const [contactPreference, setContactPreference] = useState<'chat' | 'phone'>('chat');

  const radiusOptions = ['5 km', '10 km', '25 km', '50 km'];

  const handleFinish = () => {
    router.replace('/(app)/(home)' as any);
  };

  const handleSkip = () => {
    router.replace('/(app)/(home)' as any);
  };

  return (
    <View style={styles.container}>
      {/* Header with skip action */}
      <AppHeader
        title="Donor profile"
        backAction="back"
        rightAction={
          <Pressable
            onPress={handleSkip}
            style={styles.skipButton}
            accessibilityRole="button"
            accessibilityLabel="Skip for now"
          >
            <AppText variant="body" color="primary" style={styles.skipText}>
              Skip for now
            </AppText>
          </Pressable>
        }
      />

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
            {radiusOptions.map((radius) => (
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
        <PrimaryButton
          label="Finish setup"
          onPress={handleFinish}
          fullWidth
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  skipButton: {
    height: components.touchTarget.min,
    paddingHorizontal: components.input.horizontalPadding,
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    fontWeight: '600',
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
  },
  progressBar: {
    height: spacing.xs,
    backgroundColor: colors.border,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.base,
  },
  title: {
    ...typography.display,
    color: colors.navy,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing['xs+'],
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.base,
    ...shadows.sm,
    gap: spacing['md+'],
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['md+'],
  },
  bloodBadge: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodBadgeText: {
    ...typography.h1,
    color: colors.primary,
  },
  cardTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cardSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  linkText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.primary,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: radii.full,
    backgroundColor: colors.textDisabled,
    justifyContent: 'center',
    padding: 3,
  },
  toggleOn: {
    backgroundColor: colors.success,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  toggleThumbOn: {
    transform: [{ translateX: 20 }],
  },
  divider: {
    height: components.border.default,
    backgroundColor: colors.border,
  },
  fieldContainer: {
    gap: spacing['xs+'],
  },
  fieldLabel: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  optional: {
    fontWeight: '400',
    color: colors.textSecondary,
  },
  input: {
    height: components.input.height,
    borderRadius: components.input.radius,
    borderWidth: components.border.thick,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: components.input.horizontalPadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  note: {
    flexDirection: 'row',
    gap: spacing['sm+'],
    padding: spacing.md,
    paddingHorizontal: spacing['md+'],
    borderRadius: radii.md,
    backgroundColor: colors.infoLight,
  },
  noteText: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.navy,
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pill: {
    height: components.iconButton.sizeSmall,
    paddingHorizontal: spacing['md+'],
    borderRadius: radii.full,
    borderWidth: components.border.default,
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
    ...typography.body,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  pillTextSelected: {
    color: colors.textInverse,
  },
  list: {
    backgroundColor: colors.surface,
    borderWidth: components.border.default,
    borderColor: colors.border,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing['md+'],
    paddingHorizontal: spacing.base,
    minHeight: components.listItem.minHeight,
    borderBottomWidth: components.border.default,
    borderBottomColor: colors.border,
  },
  listIcon: {
    width: components.iconButton.sizeSmall,
    height: components.iconButton.sizeSmall,
    borderRadius: radii.sm,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  listItemSubtext: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radii.xs,
    borderWidth: components.border.thick,
    borderColor: colors.textMuted,
    backgroundColor: colors.surface,
  },
  radioSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
