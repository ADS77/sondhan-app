import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 35 Hospital Profile Screen
 * Design reference: OrgProfile.dc.html
 *
 * Organisation profile showing hospital/blood bank information, current blood need, and open requests.
 */

type BloodNeedStatus = 'OK' | 'Low' | 'Urgent';

type BloodNeed = {
  group: string;
  status: BloodNeedStatus;
};

const BLOOD_NEEDS: BloodNeed[] = [
  { group: 'A+', status: 'OK' },
  { group: 'A−', status: 'Low' },
  { group: 'B+', status: 'OK' },
  { group: 'B−', status: 'Low' },
  { group: 'O+', status: 'OK' },
  { group: 'O−', status: 'Urgent' },
  { group: 'AB+', status: 'OK' },
  { group: 'AB−', status: 'Low' },
];

export default function OrgProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isFollowing, setIsFollowing] = useState(false);

  const getStatusStyle = (status: BloodNeedStatus) => {
    switch (status) {
      case 'Urgent':
        return {
          container: { backgroundColor: '#FDECEE', borderColor: '#F3B5BC' },
          text: { color: '#B01E2E', fontWeight: '700' as const },
        };
      case 'Low':
        return {
          container: { backgroundColor: '#FEF4E2', borderColor: '#F7D8A0' },
          text: { color: '#8A5A06', fontWeight: '600' as const },
        };
      default:
        return {
          container: {},
          text: { color: '#1E7A4C', fontWeight: '600' as const },
        };
    }
  };

  return (
    <View style={styles.container}>
      {/* Navy Header */}
      <View style={[styles.navyHeader, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <View style={styles.previewBadge}>
          <AppText style={styles.previewBadgeText}>Organisation · preview</AppText>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Profile card */}
          <View style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={styles.orgIcon}>
                <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#B01E2E" strokeWidth={1.8}>
                  <Rect x="4" y="3" width="16" height="18" rx="2" />
                  <Path d="M12 7v6M9 10h6M10 21v-4h4v4" />
                </Svg>
              </View>
              <View style={{ flex: 1 }} />
              <Pressable
                style={[styles.followButton, isFollowing && styles.followButtonActive]}
                onPress={() => setIsFollowing(!isFollowing)}
                accessibilityRole="button"
              >
                <AppText style={[styles.followButtonText, isFollowing && styles.followButtonTextActive]}>
                  {isFollowing ? 'Following' : 'Follow'}
                </AppText>
              </Pressable>
            </View>

            <View style={styles.orgInfo}>
              <View style={styles.nameRow}>
                <AppText style={styles.orgName}>Dhanmondi Central Blood Bank</AppText>
              </View>
              <View style={styles.verifiedBadge}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={1.8}>
                  <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
                  <Path d="m9 12 2 2 4-4" />
                </Svg>
                <AppText style={styles.verifiedText}>Verified organisation</AppText>
              </View>
              <AppText style={styles.orgDetails}>
                Blood bank · Dhanmondi, Dhaka · ~1.6 km · Open 24 hours
              </AppText>
            </View>

            {/* Action buttons */}
            <View style={styles.actionButtons}>
              <Pressable style={styles.actionButton} accessibilityRole="button">
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" />
                </Svg>
                <AppText style={styles.actionButtonText}>Directions</AppText>
              </Pressable>
              <Pressable style={styles.actionButton} accessibilityRole="button">
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                </Svg>
                <AppText style={styles.actionButtonText}>Message</AppText>
              </Pressable>
            </View>
          </View>

          {/* Current need card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <AppText style={styles.cardTitle}>Current need</AppText>
              <AppText style={styles.updateTime}>Updated 1 h ago by organisation</AppText>
            </View>

            {/* Blood group chips */}
            <View style={styles.bloodChips}>
              {BLOOD_NEEDS.map((need) => {
                const statusStyle = getStatusStyle(need.status);
                return (
                  <View
                    key={need.group}
                    style={[styles.bloodChip, statusStyle.container]}
                  >
                    <AppText style={styles.bloodChipGroup}>{need.group}</AppText>
                    <AppText style={[styles.bloodChipStatus, statusStyle.text]}>
                      {need.status}
                    </AppText>
                  </View>
                );
              })}
            </View>

            <AppText style={styles.helpText}>
              Labels in words and colour so status is never shown by colour alone.
            </AppText>
          </View>

          {/* Open requests */}
          <View style={styles.section}>
            <AppText style={styles.sectionTitle}>Open requests</AppText>
            <Pressable style={styles.requestCard} accessibilityRole="button">
              <View style={styles.bloodGroupBadge}>
                <AppText style={styles.bloodGroupBadgeText}>O−</AppText>
              </View>
              <View style={styles.requestContent}>
                <AppText style={styles.requestTitle}>4 units · ongoing need</AppText>
                <AppText style={styles.requestSubtitle}>Walk in any time · ID required</AppText>
              </View>
              <View style={styles.urgentBadge}>
                <AppText style={styles.urgentBadgeText}>Urgent</AppText>
              </View>
            </Pressable>
          </View>

          {/* Event card */}
          <Pressable style={styles.eventCard} accessibilityRole="button">
            <View style={styles.eventIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Rect x="3" y="5" width="18" height="16" rx="2" />
                <Path d="M3 10h18M8 3v4M16 3v4" />
              </Svg>
            </View>
            <View style={styles.eventContent}>
              <AppText style={styles.eventTitle}>Donation camp · 28 Nov</AppText>
              <AppText style={styles.eventSubtitle}>Hosted with Green Life Youth Club</AppText>
            </View>
            <AppText style={styles.viewLink}>View</AppText>
          </Pressable>

          {/* Coming soon card */}
          <View style={styles.comingSoonCard}>
            <View style={styles.comingSoonHeader}>
              <AppText style={styles.comingSoonTitle}>Organisation dashboard</AppText>
              <View style={styles.comingSoonBadge}>
                <AppText style={styles.comingSoonBadgeText}>Coming soon</AppText>
              </View>
            </View>
            <AppText style={styles.comingSoonText}>
              Hospitals, blood banks and NGOs will manage stock, bulk requests and verified donations from one place.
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
    backgroundColor: colors.background,
  },
  navyHeader: {
    height: 120,
    backgroundColor: colors.navy,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBadge: {
    position: 'absolute',
    right: 16,
    top: 22,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  previewBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    marginTop: -40,
    gap: 16,
  },
  profileCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  orgIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FDECEE',
    borderWidth: 4,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -40,
    shadowColor: '#0F1724',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  followButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  followButtonActive: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  followButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  followButtonTextActive: {
    color: colors.navy,
  },
  orgInfo: {
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 6,
  },
  orgName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#2E9D65',
  },
  orgDetails: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  updateTime: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  bloodChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodChip: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: 'calc((100% - 24px) / 4)' as any,
    height: 60,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 0,
  },
  bloodChipGroup: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.navy,
  },
  bloodChipStatus: {
    fontFamily: 'Inter',
    fontSize: 12,
  },
  helpText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  bloodGroupBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: colors.surface,
  },
  requestContent: {
    flex: 1,
    gap: 2,
  },
  requestTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  requestSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  urgentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FDECEE',
  },
  urgentBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  eventIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventContent: {
    flex: 1,
    gap: 2,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  eventSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  viewLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  comingSoonCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    gap: 8,
  },
  comingSoonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  comingSoonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  comingSoonBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
  },
  comingSoonBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  comingSoonText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
  },
});
