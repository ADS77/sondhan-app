import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 32 Privacy Settings Screen
 * Design reference: Privacy.dc.html
 *
 * Privacy and discoverability settings for user profile.
 */

type ToggleSettings = {
  discoverable: boolean;
  showName: boolean;
  showCount: boolean;
  showActive: boolean;
  useLocation: boolean;
};

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [hasBlockedUser, setHasBlockedUser] = useState(true);
  const [toggles, setToggles] = useState<ToggleSettings>({
    discoverable: true,
    showName: true,
    showCount: true,
    showActive: false,
    useLocation: true,
  });

  const toggleSetting = (key: keyof ToggleSettings) => {
    setToggles({ ...toggles, [key]: !toggles[key] });
  };

  const toggleSettings = [
    {
      key: 'discoverable' as keyof ToggleSettings,
      label: 'Discoverable as a donor',
      help: 'Turn off to disappear from all donor searches',
    },
    {
      key: 'showName' as keyof ToggleSettings,
      label: 'Show my short name',
      help: 'Off: appear as "Donor #5512"',
    },
    {
      key: 'showCount' as keyof ToggleSettings,
      label: 'Show verified donation count',
      help: 'Helps requesters trust your profile',
    },
    {
      key: 'showActive' as keyof ToggleSettings,
      label: 'Show "last active"',
      help: 'Shown as today / this week only',
    },
    {
      key: 'useLocation' as keyof ToggleSettings,
      label: 'Use location for matching',
      help: 'Approximate area only · while using the app',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Privacy</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Info note */}
          <View style={styles.infoNote}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64748B"
              strokeWidth={1.8}
              style={{ marginTop: 2 }}
            >
              <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
            </Svg>
            <AppText style={styles.infoNoteText}>
              Your phone, email, address and exact location are <AppText style={{ fontWeight: '600' }}>never</AppText> shown in search. Distance is always rounded.
            </AppText>
          </View>

          {/* Toggle settings */}
          <View style={styles.list}>
            {toggleSettings.map((setting) => (
              <Pressable
                key={setting.key}
                style={styles.toggleItem}
                onPress={() => toggleSetting(setting.key)}
                accessibilityRole="button"
              >
                <View style={styles.toggleItemContent}>
                  <AppText style={styles.toggleItemLabel}>{setting.label}</AppText>
                  <AppText style={styles.toggleItemHelp}>{setting.help}</AppText>
                </View>
                <View style={[styles.toggle, toggles[setting.key] && styles.toggleOn]}>
                  <View style={[styles.toggleThumb, toggles[setting.key] && styles.toggleThumbOn]} />
                </View>
              </Pressable>
            ))}
          </View>

          {/* Request settings */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>Who can send me blood requests?</AppText>
            <View style={styles.segmentedControl}>
              <Pressable
                style={[styles.segmentButton, !verifiedOnly && styles.segmentButtonActive]}
                onPress={() => setVerifiedOnly(false)}
                accessibilityRole="button"
              >
                <AppText
                  style={[styles.segmentButtonText, !verifiedOnly && styles.segmentButtonTextActive]}
                >
                  Anyone nearby
                </AppText>
              </Pressable>
              <Pressable
                style={[styles.segmentButton, verifiedOnly && styles.segmentButtonActive]}
                onPress={() => setVerifiedOnly(true)}
                accessibilityRole="button"
              >
                <AppText
                  style={[styles.segmentButtonText, verifiedOnly && styles.segmentButtonTextActive]}
                >
                  Verified only
                </AppText>
              </Pressable>
            </View>
            <AppText style={styles.fieldHelp}>
              To protect donors, each requester can send you at most 3 requests per day.
            </AppText>
          </View>

          {/* Blocked users */}
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Blocked users</AppText>
            <View style={styles.list}>
              {hasBlockedUser ? (
                <View style={styles.listItem}>
                  <View style={styles.anonymousAvatar}>
                    <AppText style={styles.anonymousAvatarText}>#22</AppText>
                  </View>
                  <View style={styles.listItemContent}>
                    <AppText style={styles.listItemTitle}>User #2290</AppText>
                    <AppText style={styles.listItemSubtitle}>Blocked 3 Oct · spam requests</AppText>
                  </View>
                  <Pressable
                    style={styles.unblockButton}
                    onPress={() => setHasBlockedUser(false)}
                    accessibilityRole="button"
                  >
                    <AppText style={styles.unblockButtonText}>Unblock</AppText>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.listItem}>
                  <AppText style={styles.emptyText}>You haven't blocked anyone.</AppText>
                </View>
              )}
            </View>
          </View>

          {/* Your data */}
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Your data</AppText>
            <View style={styles.list}>
              <Pressable style={styles.linkItem} accessibilityRole="button">
                <AppText style={styles.linkItemText}>Download my data</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>

              <Pressable style={styles.linkItem} accessibilityRole="button">
                <AppText style={[styles.linkItemText, styles.linkItemTextDanger]}>Delete account</AppText>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#B01E2E" strokeWidth={1.8}>
                  <Path d="m9 18 6-6-6-6" />
                </Svg>
              </Pressable>
            </View>
          </View>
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
  infoNote: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#64748B',
  },
  list: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  toggleItemContent: {
    flex: 1,
    gap: 2,
  },
  toggleItemLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.navy,
  },
  toggleItemHelp: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    padding: 2,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: '#2E9D65',
  },
  toggleThumb: {
    width: 20,
    height: 20,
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
  field: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  fieldHelp: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  segmentedControl: {
    flexDirection: 'row',
    padding: 2,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: colors.surface,
  },
  segmentButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  segmentButtonTextActive: {
    fontWeight: '600',
    color: colors.navy,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  anonymousAvatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
  },
  anonymousAvatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: colors.surface,
  },
  listItemContent: {
    flex: 1,
    gap: 2,
  },
  listItemTitle: {
    fontSize: 15,
    color: colors.navy,
  },
  listItemSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  unblockButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  unblockButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  linkItemText: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
  },
  linkItemTextDanger: {
    color: '#B01E2E',
  },
});
