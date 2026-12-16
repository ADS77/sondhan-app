import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { useCreateBloodRequest } from '@/features/requests/use-blood-requests';
import { toCreateRequestPayload } from '@/features/requests/request-details';
import { formatBloodGroup } from '@/features/profile/blood-group';
import type { BloodGroup } from '@/types/domain';
import { colors } from '@/theme';
import { ApiError } from '@/api/errors';

/**
 * 13b Request Review Screen
 * Design reference: RequestReview.dc.html
 *
 * Final review screen before submitting a blood request with confirmation modal.
 */

type UrgencyType = 'CRITICAL' | 'URGENT' | 'ROUTINE';

const URGENCY_LABELS: Record<UrgencyType, string> = {
  CRITICAL: 'Emergency',
  URGENT: 'Within 24h',
  ROUTINE: 'Scheduled',
};

export default function RequestReviewScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    bloodGroup: string;
    units: string;
    urgency: string;
    city: string;
    district: string;
    address: string;
    hospital?: string;
    instructions?: string;
    message: string;
    latitude: string;
    longitude: string;
    patientName: string;
    neededByDate?: string;
  }>();

  const [showModal, setShowModal] = useState(false);
  const createRequest = useCreateBloodRequest();

  // Parse params
  const bloodGroup = (params.bloodGroup || 'O_NEGATIVE') as BloodGroup;
  const units = parseInt(params.units || '2', 10);
  const urgency = (params.urgency || 'CRITICAL') as UrgencyType;
  const city = params.city || 'Dhaka';
  const district = params.district || 'Dhaka';
  const address = params.address || '';
  const hospital = params.hospital?.trim() || '';
  const patientDetails = [params.patientName?.trim(), params.instructions?.trim()].filter(Boolean).join(' · ');
  const message = params.message || '';
  const latitude = parseFloat(params.latitude || '23.7465');
  const longitude = parseFloat(params.longitude || '90.3760');

  const handleSubmit = () => {
    setShowModal(true);
  };

  const handleConfirm = async () => {
    // Validate required fields
    if (!city || city.trim() === '') {
      setShowModal(false);
      Alert.alert('Missing Location', 'City is required. Please go back and select a location.');
      return;
    }

    // Validate coordinates are valid numbers
    if (isNaN(latitude) || isNaN(longitude)) {
      setShowModal(false);
      Alert.alert('Invalid Location', 'Could not determine your location. Please try again.');
      return;
    }

    try {
      const payload = toCreateRequestPayload({
        ...params,
        bloodGroup,
        units: String(units),
        urgency,
        city,
        district,
        latitude: String(latitude),
        longitude: String(longitude),
      });
      const result = await createRequest.mutateAsync(payload);
      setShowModal(false);
      // Navigate to success screen with created request data
      router.push({
        pathname: '/(requests)/success',
        params: { requestId: result.id },
      } as any);
    } catch (error) {
      setShowModal(false);
      // Show user-friendly error message
      if (error instanceof ApiError) {
        const detailsMsg = error.details ? `\n\nDetails: ${JSON.stringify(error.details)}` : '';
        Alert.alert('Request Failed', error.message + detailsMsg);
      } else {
        Alert.alert('Request Failed', 'Something went wrong. Please try again.');
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back to edit"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Review request</AppText>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Summary card */}
          <View style={styles.summaryCard}>
            {/* Blood group header */}
            <View style={styles.summaryHeader}>
              <View style={styles.bloodGroupBadgeLarge}>
                <AppText style={styles.bloodGroupBadgeLargeText}>{formatBloodGroup(bloodGroup)}</AppText>
              </View>
              <View style={styles.summaryHeaderContent}>
                <AppText style={styles.summaryTitle}>
                  {units} {units === 1 ? 'unit' : 'units'} of {formatBloodGroup(bloodGroup)}
                </AppText>
                <AppText style={styles.summarySubtitle}>{URGENCY_LABELS[urgency]}</AppText>
              </View>
              <Pressable onPress={() => router.back()} accessibilityRole="button">
                <AppText style={styles.editLink}>Edit</AppText>
              </Pressable>
            </View>

            {/* Details list */}
            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                  <Circle cx="12" cy="10" r="2" />
                </Svg>
              </View>
              <View style={styles.detailContent}>
                <AppText style={styles.detailTitle}>{hospital || `${city}, ${district}`}</AppText>
                <AppText style={styles.detailSubtitle}>
                  {[address, hospital && `${city}, ${district}`].filter(Boolean).join(' · ') || 'No specific address provided'}
                </AppText>
              </View>
            </View>

            {params.neededByDate ? (
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M12 7v5l3 2" />
                  </Svg>
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailTitle}>Needed by</AppText>
                  <AppText style={styles.detailSubtitle}>
                    {new Date(params.neededByDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                  </AppText>
                </View>
              </View>
            ) : null}

            {patientDetails ? (
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Circle cx="12" cy="8" r="4" />
                    <Path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                  </Svg>
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailTitle}>{patientDetails}</AppText>
                  <AppText style={styles.detailSubtitle}>Only shown to donors who accept</AppText>
                </View>
              </View>
            ) : null}

            {message ? (
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                    <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                  </Svg>
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailTitle}>Message</AppText>
                  <AppText style={styles.detailSubtitle}>{message}</AppText>
                </View>
              </View>
            ) : null}

            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                  <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                  <Circle cx="12" cy="12" r="3" />
                </Svg>
              </View>
              <View style={styles.detailContent}>
                <AppText style={styles.detailTitle}>Visible to nearby {formatBloodGroup(bloodGroup)} donors</AppText>
                <AppText style={styles.detailSubtitle}>Within 10 km · contact via in-app chat first</AppText>
              </View>
            </View>
          </View>

          {/* What happens next */}
          <View style={styles.nextStepsCard}>
            <AppText style={styles.nextStepsTitle}>What happens next</AppText>
            <View style={styles.nextStep}>
              <View style={styles.stepNumber}>
                <AppText style={styles.stepNumberText}>1</AppText>
              </View>
              <AppText style={styles.stepText}>
                We notify available {formatBloodGroup(bloodGroup)} donors nearby.
              </AppText>
            </View>
            <View style={styles.nextStep}>
              <View style={styles.stepNumber}>
                <AppText style={styles.stepNumberText}>2</AppText>
              </View>
              <AppText style={styles.stepText}>
                Donors accept or decline — you&apos;ll get a notification for each reply.
              </AppText>
            </View>
            <View style={styles.nextStep}>
              <View style={styles.stepNumber}>
                <AppText style={styles.stepNumberText}>3</AppText>
              </View>
              <AppText style={styles.stepText}>
                A private chat opens with every donor who accepts.
              </AppText>
            </View>
          </View>

          {/* Warning note */}
          <View style={styles.warningNote}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D97706"
              strokeWidth={1.8}
              style={styles.warningIcon}
            >
              <Path d="M12 9v4M12 17h.01" />
              <Path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
            </Svg>
            <AppText style={styles.warningText}>
              Please also inform the hospital blood bank. Sondhan helps you find donors but does not replace
              hospital screening.
            </AppText>
          </View>

          <View style={{ height: 20 }} />

          {/* Submit button */}
          <Pressable style={styles.submitButton} onPress={handleSubmit} accessibilityRole="button">
            <AppText style={styles.submitButtonText}>Submit request</AppText>
          </Pressable>
        </View>
      </ScrollView>

      {/* Confirmation modal */}
      <Modal visible={showModal} transparent animationType="fade" onRequestClose={() => { if (!createRequest.isPending) setShowModal(false); }}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.scrim} onPress={() => { if (!createRequest.isPending) setShowModal(false); }} />
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
              </Svg>
            </View>
            <AppText style={styles.modalTitle}>Notify nearby donors?</AppText>
            <AppText style={styles.modalText}>
              Nearby {formatBloodGroup(bloodGroup)} donors will get a push notification for this {URGENCY_LABELS[urgency].toLowerCase()} request. You can cancel it anytime.
            </AppText>
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButtonSecondary, createRequest.isPending && styles.buttonDisabled]}
                onPress={() => setShowModal(false)}
                accessibilityRole="button"
                disabled={createRequest.isPending}
              >
                <AppText style={styles.modalButtonSecondaryText}>Not yet</AppText>
              </Pressable>
              <Pressable
                style={[styles.modalButtonPrimary, createRequest.isPending && styles.buttonDisabled]}
                onPress={handleConfirm}
                accessibilityRole="button"
                disabled={createRequest.isPending}
              >
                {createRequest.isPending ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <AppText style={styles.modalButtonPrimaryText}>Yes, notify</AppText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
    gap: 8,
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
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 16,
  },
  summaryCard: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    paddingHorizontal: 16,
    backgroundColor: '#FDECEE',
    gap: 12,
  },
  bloodGroupBadgeLarge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeLargeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 20,
    color: colors.surface,
  },
  summaryHeaderContent: {
    flex: 1,
    gap: 2,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.navy,
  },
  summarySubtitle: {
    fontSize: 13,
    color: '#8E1824',
  },
  editLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3B82F6',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailContent: {
    flex: 1,
    gap: 4,
  },
  detailTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  detailSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
  nextStepsCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  nextStepsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  nextStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#1F2937',
  },
  warningNote: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FEF3E6',
    borderWidth: 1,
    borderColor: '#F7D8A0',
    gap: 10,
  },
  warningIcon: {
    marginTop: 2,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#92400E',
  },
  submitButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    padding: 24,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: 14,
    shadowColor: 'rgba(0,0,0,0.3)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 12,
  },
  modalIcon: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  modalButtonSecondary: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonSecondaryText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  modalButtonPrimary: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonPrimaryText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.surface,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
