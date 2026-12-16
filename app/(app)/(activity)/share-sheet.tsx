import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { canMarkComplete } from '@/features/donations/donation-rules';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 22 Share Sheet Screen
 * Design reference: ShareSheet.dc.html
 *
 * Bottom sheet modal for sharing location, hospital details, phone number, or marking donation complete.
 */

type SheetMode = 'menu' | 'phone';

export default function ShareSheetScreen() {
  const router = useRouter();
  const { requestId } = useLocalSearchParams<{ requestId?: string }>();
  const userId = useSessionStore((s) => s.profile?.id);
  const { data: request } = useBloodRequestDetail(requestId);
  const [mode, setMode] = useState<SheetMode>('menu');

  return (
    <View style={styles.container}>
      {/* Background chat view (blurred) */}
      <View style={styles.chatBackground}>
        <View style={styles.chatHeader}>
          <Pressable style={styles.backButton}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
              <Path d="m15 18-6-6 6-6" />
            </Svg>
          </Pressable>
          <View style={styles.avatarSmall}>
            <AppText style={styles.avatarSmallText}>TA</AppText>
          </View>
          <AppText style={styles.chatTitle}>Tanvir A.</AppText>
        </View>
        <View style={styles.message}>
          <View style={styles.bubbleIn}>
            <AppText style={styles.bubbleText}>I have arrived at the hospital.</AppText>
          </View>
        </View>
      </View>

      {/* Scrim */}
      <Pressable style={styles.scrim} onPress={() => router.back()} accessibilityLabel="Close" />

      {/* Bottom sheet */}
      <View style={styles.sheet}>
        <View style={styles.grab} />

        {/* Menu mode */}
        {mode === 'menu' && (
          <>
            <AppText style={styles.sheetTitle}>Share with Tanvir</AppText>

            {/* Share options */}
            <View style={styles.list}>
              <Pressable style={styles.listItem} accessibilityRole="button">
                <View style={styles.iconContainerNavy}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="7" />
                    <Circle cx="12" cy="12" r="2.5" />
                    <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                  </Svg>
                </View>
                <View style={styles.listItemContent}>
                  <AppText style={styles.listItemTitle}>Live location for 1 hour</AppText>
                  <AppText style={styles.listItemSubtitle}>
                    Stops automatically · you can end it anytime
                  </AppText>
                </View>
              </Pressable>

              <Pressable style={styles.listItem} accessibilityRole="button">
                <View style={styles.iconContainerNavy}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                    <Rect x="4" y="3" width="16" height="18" rx="2" />
                    <Path d="M12 7v6M9 10h6M10 21v-4h4v4" />
                  </Svg>
                </View>
                <View style={styles.listItemContent}>
                  <AppText style={styles.listItemTitle}>Hospital & ward details</AppText>
                  <AppText style={styles.listItemSubtitle}>Square Hospital · ICU, 6th floor</AppText>
                </View>
              </Pressable>

              <Pressable style={styles.listItem} onPress={() => setMode('phone')} accessibilityRole="button">
                <View style={styles.iconContainerNavy}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                    <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                  </Svg>
                </View>
                <View style={styles.listItemContent}>
                  <AppText style={styles.listItemTitle}>My phone number</AppText>
                  <AppText style={styles.listItemSubtitle}>Only if you&apos;re comfortable</AppText>
                </View>
              </Pressable>
            </View>

            {canMarkComplete(request, userId) && (
              <>
                <AppText style={styles.sectionLabel}>Donor actions</AppText>

                {/* Mark complete button */}
                <Pressable
                  style={styles.markCompleteCard}
                  onPress={() => router.replace({ pathname: '/(activity)/mark-complete', params: { requestId } } as any)}
                  accessibilityRole="button"
                >
                  <View style={styles.iconContainerSuccess}>
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={2.4}>
                      <Path d="M5 12l5 5L20 7" />
                    </Svg>
                  </View>
                  <View style={styles.listItemContent}>
                    <AppText style={styles.listItemTitle}>Mark donation as completed</AppText>
                    <AppText style={styles.listItemSubtitle}>The requester will be asked to confirm</AppText>
                  </View>
                </Pressable>
              </>
            )}
          </>
        )}

        {/* Phone confirmation mode */}
        {mode === 'phone' && (
          <>
            <View style={styles.iconContainerWarning}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth={1.8}>
                <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </Svg>
            </View>

            <AppText style={styles.sheetTitle}>Share your phone number?</AppText>

            <AppText style={styles.phoneText}>
              Tanvir will see <AppText style={styles.phoneNumber}>+880 1712-345678</AppText> in this chat. This
              can&apos;t be unshared once seen.
            </AppText>

            <View style={styles.buttonRow}>
              <Pressable
                style={styles.secondaryButton}
                onPress={() => setMode('menu')}
                accessibilityRole="button"
              >
                <AppText style={styles.secondaryButtonText}>Keep private</AppText>
              </Pressable>
              <Pressable
                style={styles.primaryButton}
                onPress={() => router.back()}
                accessibilityRole="button"
              >
                <AppText style={styles.primaryButtonText}>Share number</AppText>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  chatBackground: {
    flex: 1,
    backgroundColor: colors.background,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    gap: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmall: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmallText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: colors.surface,
  },
  chatTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  message: {
    padding: 16,
  },
  bubbleIn: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    padding: 14,
    maxWidth: '80%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.navy,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 16,
  },
  grab: {
    width: 32,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  list: {
    gap: 0,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  iconContainerNavy: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerSuccess: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: '#BFE3CF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerWarning: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: '#FEF3E6',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  listItemContent: {
    flex: 1,
    gap: 2,
  },
  listItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  listItemSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  sectionLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  markCompleteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#F3FAF6',
    borderWidth: 1,
    borderColor: '#BFE3CF',
    gap: 12,
  },
  phoneText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  phoneNumber: {
    fontWeight: '600',
    color: '#1F2937',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  primaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
});
