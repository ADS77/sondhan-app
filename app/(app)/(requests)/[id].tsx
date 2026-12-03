import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 16 Request Details Screen
 * Design reference: RequestDetails.dc.html
 *
 * Shows comprehensive request details with donor responses and timeline.
 */
export default function RequestDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  // Mock data
  const requestData = {
    id: 'SDN-24-01874',
    bloodGroup: 'O−',
    units: 2,
    hospital: 'Square Hospital',
    location: 'Panthapath',
    urgency: 'Emergency',
    neededBy: 'Today, 6:00 PM',
    floor: 'ICU, 6th floor',
    message: 'My father is having surgery this evening. Any help is deeply appreciated. Transport can be arranged.',
    status: cancelled ? 'Cancelled' : 'Donor accepted',
    progress: cancelled ? 'Donors informed' : '1 of 2 units covered',
    createdAt: 'today, 2:05 PM',
  };

  const donors = [
    { id: '1', initials: 'TA', name: 'Tanvir A.', status: 'Accepted', details: 'Accepted 2:31 PM · ~1.2 km', type: 'accepted' },
    { id: '2', initials: '#31', name: 'Donor #3107', status: 'Question', details: 'Asked: "Is parking available?"', type: 'question', isAnonymous: true },
    { id: '3', initials: 'MR', name: 'Mehedi R.', status: 'Declined', details: 'Not available before 6 PM', type: 'declined' },
  ];

  const handleResend = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2600);
  };

  const handleCancel = () => {
    setShowCancelModal(false);
    setCancelled(true);
  };

  const getStatusStyle = (type: string) => {
    switch (type) {
      case 'accepted': return { backgroundColor: '#E6F5ED', color: '#2E9D65' };
      case 'question': return { backgroundColor: '#FEF3E6', color: '#D97706' };
      case 'declined': return { backgroundColor: '#F1F5F9', color: '#64748B' };
      default: return { backgroundColor: '#F1F5F9', color: '#64748B' };
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <View style={styles.headerContent}>
          <AppText style={styles.headerTitle}>Request {requestData.id}</AppText>
          <AppText style={styles.headerSubtitle}>Created {requestData.createdAt}</AppText>
        </View>
        <Pressable onPress={() => router.push('/(requests)/create' as any)} style={styles.editButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="M4 20h4L19 9l-4-4L4 16z" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Main request card */}
          <View style={styles.requestCard}>
            <View style={styles.requestCardTop}>
              <View style={styles.bloodGroupBadgeLarge}>
                <AppText style={styles.bloodGroupBadgeLargeText}>{requestData.bloodGroup}</AppText>
              </View>
              <View style={styles.requestCardContent}>
                <AppText style={styles.requestTitle}>{requestData.units} units needed</AppText>
                <AppText style={styles.requestSubtitle}>{requestData.hospital} · {requestData.location}</AppText>
              </View>
              <View style={styles.urgencyBadge}>
                <AppText style={styles.urgencyBadgeText}>{requestData.urgency}</AppText>
              </View>
            </View>

            <View style={styles.statusBar}>
              <View style={[styles.statusBadge, cancelled ? { backgroundColor: '#F1F5F9' } : { backgroundColor: '#E6F5ED' }]}>
                <AppText style={[styles.statusBadgeText, cancelled ? { color: '#64748B' } : { color: '#2E9D65' }]}>
                  {requestData.status}
                </AppText>
              </View>
              <AppText style={styles.progressText}>{requestData.progress}</AppText>
            </View>

            <View style={styles.twoColumnGrid}>
              <View style={styles.gridItem}>
                <AppText style={styles.gridLabel}>Needed by</AppText>
                <AppText style={styles.gridValue}>{requestData.neededBy}</AppText>
              </View>
              <View style={styles.gridItem}>
                <AppText style={styles.gridLabel}>Location</AppText>
                <AppText style={styles.gridValue}>{requestData.floor}</AppText>
              </View>
            </View>

            <View style={styles.messageSection}>
              <AppText style={styles.messageLabel}>Your message</AppText>
              <AppText style={styles.messageText}>{requestData.message}</AppText>
            </View>
          </View>

          {/* Donor responses */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppText style={styles.sectionTitle}>Donor responses</AppText>
              <AppText style={styles.sectionMeta}>14 notified</AppText>
            </View>
            <View style={styles.donorsList}>
              {donors.map((donor) => {
                const statusStyle = getStatusStyle(donor.type);
                return (
                  <Pressable
                    key={donor.id}
                    style={styles.donorItem}
                    onPress={() => donor.type === 'question' && router.push('/(activity)/donor-response' as any)}
                    accessibilityRole="button"
                  >
                    <View style={[styles.avatar, donor.isAnonymous && styles.avatarAnonymous]}>
                      <AppText style={styles.avatarText}>{donor.initials}</AppText>
                    </View>
                    <View style={styles.donorContent}>
                      <AppText style={styles.donorName}>{donor.name}</AppText>
                      <AppText style={styles.donorDetails}>{donor.details}</AppText>
                    </View>
                    <View style={[styles.donorStatusBadge, { backgroundColor: statusStyle.backgroundColor }]}>
                      <AppText style={[styles.donorStatusText, { color: statusStyle.color }]}>{donor.status}</AppText>
                    </View>
                    {donor.type === 'accepted' && (
                      <Pressable style={styles.chatButton} accessibilityRole="button">
                        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                          <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                        </Svg>
                      </Pressable>
                    )}
                    {donor.type === 'question' && (
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.8}>
                        <Path d="m9 18 6-6-6-6" />
                      </Svg>
                    )}
                  </Pressable>
                );
              })}
              <View style={styles.pendingItem}>
                <View style={styles.pendingIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M12 7v5l3 2" />
                  </Svg>
                </View>
                <AppText style={styles.pendingText}>11 donors haven't replied yet</AppText>
              </View>
            </View>
          </View>

          {/* Timeline */}
          <View style={styles.timelineCard}>
            <AppText style={styles.sectionTitle}>Request timeline</AppText>
            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.timelineDotCompleted]}>
                  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>Submitted</AppText>
                  <AppText style={styles.timelineSubtitle}>2:05 PM</AppText>
                </View>
              </View>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.timelineDotCompleted]}>
                  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>Searching for donors</AppText>
                  <AppText style={styles.timelineSubtitle}>14 O− donors notified · 2:06 PM</AppText>
                </View>
              </View>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.timelineDotCompleted]}>
                  <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                </View>
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>Donor contacted</AppText>
                  <AppText style={styles.timelineSubtitle}>3 responses so far</AppText>
                </View>
              </View>
              <View style={[styles.timelineItem, cancelled && styles.timelineItemWarning]}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={styles.timelineTitle}>Donor accepted</AppText>
                  <AppText style={styles.timelineSubtitle}>Tanvir A. · 2:31 PM · chat open</AppText>
                </View>
              </View>
              <View style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={[styles.timelineTitle, styles.timelineTitleInactive]}>Donation scheduled</AppText>
                </View>
              </View>
              <View style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={[styles.timelineTitle, styles.timelineTitleInactive]}>Donation completed by donor</AppText>
                </View>
              </View>
              <View style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={[styles.timelineTitle, styles.timelineTitleInactive]}>Awaiting your confirmation</AppText>
                </View>
              </View>
              <View style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <AppText style={[styles.timelineTitle, styles.timelineTitleInactive]}>Verified completed</AppText>
                </View>
              </View>
            </View>
          </View>

          {/* Action buttons */}
          <View style={styles.twoColumnGrid}>
            <Pressable style={styles.secondaryButton} onPress={handleResend} accessibilityRole="button">
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
              </Svg>
              <AppText style={styles.secondaryButtonText}>Resend alerts</AppText>
            </Pressable>
            <Pressable style={styles.secondaryButton} accessibilityRole="button">
              <AppText style={styles.secondaryButtonText}>View responses</AppText>
            </Pressable>
          </View>

          <Pressable style={[styles.disabledButton]} accessibilityRole="button" disabled>
            <AppText style={styles.disabledButtonText}>Confirm donation (after donor marks it)</AppText>
          </Pressable>

          <Pressable style={styles.cancelButton} onPress={() => setShowCancelModal(true)} accessibilityRole="button">
            <AppText style={styles.cancelButtonText}>Cancel request</AppText>
          </Pressable>
        </View>
      </ScrollView>

      {/* Cancel Modal */}
      <Modal visible={showCancelModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Pressable style={styles.scrim} onPress={() => setShowCancelModal(false)} />
          <View style={styles.modalContent}>
            <AppText style={styles.modalTitle}>Cancel this request?</AppText>
            <AppText style={styles.modalText}>
              Tanvir A. and other donors will be told it's no longer needed. The chat will be archived.
            </AppText>
            <View style={styles.reasonField}>
              <AppText style={styles.reasonLabel}>Reason</AppText>
              <View style={styles.reasonInput}>
                <AppText style={styles.reasonInputText}>Blood arranged elsewhere</AppText>
              </View>
            </View>
            <View style={styles.modalButtons}>
              <Pressable style={styles.modalButtonSecondary} onPress={() => setShowCancelModal(false)} accessibilityRole="button">
                <AppText style={styles.modalButtonSecondaryText}>Keep it</AppText>
              </Pressable>
              <Pressable style={styles.modalButtonPrimary} onPress={handleCancel} accessibilityRole="button">
                <AppText style={styles.modalButtonPrimaryText}>Cancel request</AppText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Toast */}
      {showToast && (
        <View style={styles.toast}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#7FD6A8" strokeWidth={2.4}>
            <Path d="M5 12l5 5L20 7" />
          </Svg>
          <AppText style={styles.toastText}>Reminder sent to 11 donors. You can resend again in 30 min.</AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10, minHeight: 64, backgroundColor: colors.surface, gap: 8 },
  backButton: { width: 44, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  headerContent: { flex: 1, gap: 2 },
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.navy },
  headerSubtitle: { fontSize: 12, color: colors.textSecondary },
  editButton: { width: 44, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  scrollView: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 32, gap: 16 },
  requestCard: { padding: 16, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 14 },
  requestCardTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bloodGroupBadgeLarge: { width: 56, height: 56, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  bloodGroupBadgeLargeText: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20, color: colors.surface },
  requestCardContent: { flex: 1, gap: 2 },
  requestTitle: { fontSize: 18, fontWeight: '600', color: colors.navy },
  requestSubtitle: { fontSize: 13, color: colors.textSecondary },
  urgencyBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: '#FDECEE' },
  urgencyBadgeText: { fontSize: 13, fontWeight: '500', color: colors.primary },
  statusBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  statusBadgeText: { fontSize: 13, fontWeight: '500' },
  progressText: { fontSize: 12, fontWeight: '600', color: '#1F2937' },
  twoColumnGrid: { flexDirection: 'row', gap: 8 },
  gridItem: { flex: 1, gap: 2 },
  gridLabel: { fontSize: 12, color: colors.textSecondary },
  gridValue: { fontSize: 15, fontWeight: '600', color: colors.navy },
  messageSection: { gap: 2 },
  messageLabel: { fontSize: 12, color: colors.textSecondary },
  messageText: { fontSize: 13, lineHeight: 18, color: '#1F2937' },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.navy },
  sectionMeta: { fontSize: 12, color: colors.textSecondary },
  donorsList: { borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  donorItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarAnonymous: { backgroundColor: '#6B7280' },
  avatarText: { fontFamily: 'Manrope_700Bold', fontSize: 14, color: colors.surface },
  donorContent: { flex: 1, gap: 2 },
  donorName: { fontSize: 15, fontWeight: '600', color: colors.navy },
  donorDetails: { fontSize: 12, color: colors.textSecondary },
  donorStatusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, marginRight: 4 },
  donorStatusText: { fontSize: 13, fontWeight: '500' },
  chatButton: { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  pendingItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  pendingIcon: { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  pendingText: { flex: 1, fontSize: 14, color: '#64748B' },
  timelineCard: { padding: 16, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 16 },
  timeline: { gap: 0 },
  timelineItem: { flexDirection: 'row', gap: 12, paddingBottom: 16, position: 'relative' },
  timelineItemWarning: { borderColor: '#D97706' },
  timelineDot: { width: 24, height: 24, borderRadius: 999, borderWidth: 2, borderColor: '#E5E7EB', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  timelineDotCompleted: { borderColor: '#2E9D65', backgroundColor: '#2E9D65' },
  timelineContent: { flex: 1, gap: 2 },
  timelineTitle: { fontSize: 14, fontWeight: '600', color: colors.navy },
  timelineTitleInactive: { color: '#64748B' },
  timelineSubtitle: { fontSize: 12, color: colors.textSecondary },
  secondaryButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 36, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  secondaryButtonText: { fontSize: 14, fontWeight: '600', color: colors.navy },
  disabledButton: { height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  disabledButtonText: { fontSize: 16, fontWeight: '600', color: '#94A3B8' },
  cancelButton: { height: 52, borderRadius: 14, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  cancelButtonText: { fontSize: 16, fontWeight: '600', color: '#B01E2E' },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { width: '100%', maxWidth: 360, padding: 24, borderRadius: 20, backgroundColor: colors.surface, gap: 14, shadowColor: 'rgba(0,0,0,0.3)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 1, shadowRadius: 24, elevation: 12 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: colors.navy },
  modalText: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  reasonField: { gap: 8 },
  reasonLabel: { fontSize: 14, fontWeight: '600', color: colors.navy },
  reasonInput: { height: 52, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, justifyContent: 'center' },
  reasonInputText: { fontSize: 15, color: colors.navy },
  modalButtons: { flexDirection: 'row', width: '100%', gap: 10 },
  modalButtonSecondary: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  modalButtonSecondaryText: { fontSize: 15, fontWeight: '600', color: colors.navy },
  modalButtonPrimary: { flex: 1, height: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  modalButtonPrimaryText: { fontSize: 15, fontWeight: '600', color: colors.surface },
  toast: { position: 'absolute', left: 20, right: 20, bottom: 24, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.navy, shadowColor: 'rgba(15,23,42,0.2)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 12, elevation: 8 },
  toastText: { flex: 1, fontSize: 15, fontWeight: '500', color: colors.surface },
});
