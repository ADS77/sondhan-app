import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 33 Security Settings Screen
 * Design reference: Security.dc.html
 *
 * Security settings including password change, 2FA, and device management.
 */

type SecurityToggles = {
  twoStep: boolean;
  biometric: boolean;
  loginAlerts: boolean;
};

export default function SecurityScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('donate2026');
  const [newPassword, setNewPassword] = useState('Donate#Life26');
  const [confirmPassword, setConfirmPassword] = useState('Donate#Life26');
  const [hasOtherDevice, setHasOtherDevice] = useState(true);
  const [toggles, setToggles] = useState<SecurityToggles>({
    twoStep: true,
    biometric: false,
    loginAlerts: true,
  });

  const toggleSetting = (key: keyof SecurityToggles) => {
    setToggles({ ...toggles, [key]: !toggles[key] });
  };

  const passwordStrength = newPassword.length >= 12 && /[^a-zA-Z0-9]/.test(newPassword) ? 'Strong' : 'Medium';
  const strengthBars = passwordStrength === 'Strong' ? 3 : 2;

  const securitySettings = [
    {
      key: 'twoStep' as keyof SecurityToggles,
      label: 'Two-step verification',
      help: 'SMS code on new devices',
    },
    {
      key: 'biometric' as keyof SecurityToggles,
      label: 'App lock with fingerprint',
      help: 'Protects chats on a shared phone',
    },
    {
      key: 'loginAlerts' as keyof SecurityToggles,
      label: 'New login alerts',
      help: 'Get notified of sign-ins',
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
        <AppText style={styles.headerTitle}>Security</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Change password card */}
          <View style={styles.card}>
            <AppText style={styles.cardTitle}>Change password</AppText>

            <TextInput
              style={styles.input}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Current password"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
            />

            <TextInput
              style={[styles.input, styles.inputFocused]}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="New password"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
            />

            {/* Strength indicator */}
            <View style={styles.strengthBars}>
              {[0, 1, 2, 3].map((index) => (
                <View
                  key={index}
                  style={[
                    styles.strengthBar,
                    index < strengthBars && styles.strengthBarActive,
                  ]}
                />
              ))}
            </View>

            <AppText style={styles.strengthText}>
              <AppText style={styles.strengthTextBold}>{passwordStrength}</AppText> · 12+ characters with a symbol
            </AppText>

            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm new password"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
            />

            <Pressable style={styles.updateButton} accessibilityRole="button">
              <AppText style={styles.updateButtonText}>Update password</AppText>
            </Pressable>
          </View>

          {/* Toggle settings */}
          <View style={styles.list}>
            {securitySettings.map((setting) => (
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

          {/* Signed-in devices */}
          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Signed-in devices</AppText>
            <View style={styles.list}>
              {/* Current device */}
              <View style={styles.deviceItem}>
                <View style={styles.deviceIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Rect x="6" y="2" width="12" height="20" rx="2" />
                    <Path d="M11 18h2" />
                  </Svg>
                </View>
                <View style={styles.deviceContent}>
                  <AppText style={styles.deviceName}>Pixel 8 · this device</AppText>
                  <AppText style={styles.deviceDetails}>Dhaka · active now</AppText>
                </View>
              </View>

              {/* Other device */}
              {hasOtherDevice && (
                <View style={styles.deviceItem}>
                  <View style={styles.deviceIcon}>
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                      <Rect x="6" y="2" width="12" height="20" rx="2" />
                      <Path d="M11 18h2" />
                    </Svg>
                  </View>
                  <View style={styles.deviceContent}>
                    <AppText style={styles.deviceName}>Samsung A54</AppText>
                    <AppText style={styles.deviceDetails}>Dhaka · 3 days ago</AppText>
                  </View>
                  <Pressable
                    style={styles.signOutButton}
                    onPress={() => setHasOtherDevice(false)}
                    accessibilityRole="button"
                  >
                    <AppText style={styles.signOutButtonText}>Sign out</AppText>
                  </Pressable>
                </View>
              )}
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
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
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
  inputFocused: {
    borderColor: colors.primary,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
  },
  strengthBarActive: {
    backgroundColor: '#2E9D65',
  },
  strengthText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  strengthTextBold: {
    fontWeight: '600',
    color: '#1E7A4C',
  },
  updateButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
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
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  deviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceContent: {
    flex: 1,
    gap: 2,
  },
  deviceName: {
    fontSize: 15,
    color: colors.navy,
  },
  deviceDetails: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  signOutButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  signOutButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B01E2E',
  },
});
