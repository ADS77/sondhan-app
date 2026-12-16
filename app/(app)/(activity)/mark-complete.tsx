import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { getRequestPlace } from '@/features/requests/request-details';
import { toApiError } from '@/api/errors';
import { AppText, ErrorState, FormError } from '@/components/ui';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import {
  buildCompletionNotes,
  canMarkComplete,
  MAX_DONATION_TEXT_LENGTH,
} from '@/features/donations/donation-rules';
import { useMarkComplete } from '@/features/donations/use-donations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useSessionStore } from '@/stores/session-store';
import { colors } from '@/theme';

/**
 * 23 Mark Complete Screen
 * Design reference: MarkComplete.dc.html
 *
 * Form for donors to mark a donation as completed with its date, place and an optional note.
 */

/** Hospital and note share one backend field, so their limits add up to less than it allows. */
const MAX_HOSPITAL_LENGTH = 150;
const MAX_NOTE_LENGTH = MAX_DONATION_TEXT_LENGTH - MAX_HOSPITAL_LENGTH - 'Hospital: \n'.length;

export default function MarkCompleteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { requestId } = useLocalSearchParams<{ requestId?: string }>();
  const userId = useSessionStore((s) => s.profile?.id);

  const [showModal, setShowModal] = useState(false);
  const [note, setNote] = useState('');
  /** null until edited, so the request's location shows as the default but can still be cleared. */
  const [editedHospital, setEditedHospital] = useState<string | null>(null);

  // Date and time state
  const [donationDate, setDonationDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const { data: request, isLoading, isError, refetch } = useBloodRequestDetail(requestId);
  const hospitalName = editedHospital ?? (request ? getRequestPlace(request) : '');
  const markCompleteMutation = useMarkComplete();

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      const newDate = new Date(selectedDate);
      newDate.setHours(donationDate.getHours(), donationDate.getMinutes());
      setDonationDate(newDate);
    }
  };

  const handleTimeChange = (event: DateTimePickerEvent, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      const newDate = new Date(donationDate);
      newDate.setHours(selectedTime.getHours(), selectedTime.getMinutes());
      setDonationDate(newDate);
    }
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleSubmit = () => {
    if (!requestId) return;
    markCompleteMutation.mutate(
      {
        requestId,
        body: {
          donatedAt: donationDate.toISOString(),
          notes: buildCompletionNotes(hospitalName, note),
        },
      },
      {
        onSuccess: () =>
          router.replace({ pathname: '/(activity)/completion-submitted', params: { requestId } } as any),
        onSettled: () => setShowModal(false),
      }
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ErrorState title="Could not load this request" onRetry={() => void refetch()} />
      </View>
    );
  }

  if (!request || (!markCompleteMutation.isSuccess && !canMarkComplete(request, userId))) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ErrorState
          title="Not ready to complete"
          description="Only the accepted donor can mark a donation complete, once the request has all the donors it needs."
          onRetry={() => router.back()}
          retryLabel="Go back"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Mark donation complete</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Request card */}
          <View style={styles.requestCard}>
            <View style={styles.bloodGroupBadge}>
              <AppText style={styles.bloodGroupBadgeText}>{formatBloodGroup(request.bloodGroup)}</AppText>
            </View>
            <View style={styles.requestContent}>
              <AppText style={styles.requestTitle}>{request.requester?.name || 'Requester'}&apos;s request</AppText>
              <AppText style={styles.requestSubtitle}>
                {request.id.slice(0, 8)} · {request.requiredQuantity} {request.requiredQuantity === 1 ? 'unit' : 'units'} · {request.location?.address || request.location?.city || 'Unknown'}
              </AppText>
            </View>
          </View>

          {/* Date and time fields */}
          <View style={styles.twoColumnGrid}>
            <View style={styles.field}>
              <AppText style={styles.fieldLabel}>
                Donation date <AppText style={styles.required}>*</AppText>
              </AppText>
              <Pressable
                style={styles.inputWithIcon}
                onPress={() => setShowDatePicker(true)}
                accessibilityRole="button"
              >
                <AppText style={styles.inputText}>{formatDate(donationDate)}</AppText>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Rect x="3" y="5" width="18" height="16" rx="2" />
                  <Path d="M3 10h18M8 3v4M16 3v4" />
                </Svg>
              </Pressable>
            </View>
            <View style={styles.field}>
              <AppText style={styles.fieldLabel}>Time</AppText>
              <Pressable
                style={styles.inputWithIcon}
                onPress={() => setShowTimePicker(true)}
                accessibilityRole="button"
              >
                <AppText style={styles.inputText}>{formatTime(donationDate)}</AppText>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Circle cx="12" cy="12" r="9" />
                  <Path d="M12 7v5l3 2" />
                </Svg>
              </Pressable>
            </View>
          </View>

          {/* Hospital field */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>
              Hospital / donation centre <AppText style={styles.required}>*</AppText>
            </AppText>
            <View style={styles.inputWithIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Rect x="4" y="3" width="16" height="18" rx="2" />
                <Path d="M12 7v6M9 10h6M10 21v-4h4v4" />
              </Svg>
              <TextInput
                style={styles.inputTextEditable}
                value={hospitalName}
                onChangeText={setEditedHospital}
                maxLength={MAX_HOSPITAL_LENGTH}
                accessibilityLabel="Hospital or donation centre"
                placeholder="Enter hospital name"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          {/* Note field */}
          <View style={styles.field}>
            <AppText style={styles.fieldLabel}>
              Note <AppText style={styles.optional}>(optional)</AppText>
            </AppText>
            <TextInput
              style={styles.textarea}
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={3}
              maxLength={MAX_NOTE_LENGTH}
              accessibilityLabel="Note"
            />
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
              style={{ marginTop: 2 }}
            >
              <Path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              <Path d="M12 11v5M12 8h.01" />
            </Svg>
            <AppText style={styles.warningNoteText}>
              {request.requester?.name || 'The requester'} will be asked to confirm. The donation counts as <AppText style={{ fontWeight: '600' }}>verified</AppText> only after they confirm.
            </AppText>
          </View>

          <View style={{ flex: 1 }} />

          {markCompleteMutation.error && <FormError message={toApiError(markCompleteMutation.error).message} />}

          {/* Submit button */}
          <Pressable
            style={[styles.submitButton, !hospitalName.trim() && styles.buttonDisabled]}
            onPress={() => setShowModal(true)}
            disabled={!hospitalName.trim()}
            accessibilityRole="button"
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4}>
              <Path d="M5 12l5 5L20 7" />
            </Svg>
            <AppText style={styles.submitButtonText}>Submit as completed</AppText>
          </Pressable>
        </View>
      </ScrollView>

      {/* Date picker */}
      {showDatePicker && (
        Platform.OS === 'ios' ? (
          <View style={styles.pickerModal}>
            <View style={styles.pickerHeader}>
              <Pressable onPress={() => setShowDatePicker(false)}>
                <AppText style={styles.pickerCancel}>Cancel</AppText>
              </Pressable>
              <AppText style={styles.pickerTitle}>Select Date</AppText>
              <Pressable onPress={() => setShowDatePicker(false)}>
                <AppText style={styles.pickerDone}>Done</AppText>
              </Pressable>
            </View>
            <DateTimePicker
              value={donationDate}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          </View>
        ) : (
          <DateTimePicker
            value={donationDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )
      )}

      {/* Time picker */}
      {showTimePicker && (
        Platform.OS === 'ios' ? (
          <View style={styles.pickerModal}>
            <View style={styles.pickerHeader}>
              <Pressable onPress={() => setShowTimePicker(false)}>
                <AppText style={styles.pickerCancel}>Cancel</AppText>
              </Pressable>
              <AppText style={styles.pickerTitle}>Select Time</AppText>
              <Pressable onPress={() => setShowTimePicker(false)}>
                <AppText style={styles.pickerDone}>Done</AppText>
              </Pressable>
            </View>
            <DateTimePicker
              value={donationDate}
              mode="time"
              display="spinner"
              onChange={handleTimeChange}
            />
          </View>
        ) : (
          <DateTimePicker
            value={donationDate}
            mode="time"
            display="default"
            onChange={handleTimeChange}
          />
        )
      )}

      {/* Confirmation modal */}
      <Modal visible={showModal} transparent animationType="fade" onRequestClose={() => { if (!markCompleteMutation.isPending) setShowModal(false); }}>
        <Pressable style={styles.scrim} onPress={() => { if (!markCompleteMutation.isPending) setShowModal(false); }} accessibilityLabel="Go back" />
        <View style={styles.modalContainer}>
          <View style={styles.modal}>
            <AppText style={styles.modalTitle}>Submit donation for confirmation?</AppText>
            <AppText style={styles.modalText}>
              Only submit if you actually donated. False completions can lead to account restrictions.
            </AppText>
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButtonSecondary, markCompleteMutation.isPending && styles.buttonDisabled]}
                onPress={() => setShowModal(false)}
                accessibilityRole="button"
                disabled={markCompleteMutation.isPending}
              >
                <AppText style={styles.modalButtonSecondaryText}>Go back</AppText>
              </Pressable>
              <Pressable
                style={[styles.modalButtonPrimary, markCompleteMutation.isPending && styles.buttonDisabled]}
                onPress={handleSubmit}
                accessibilityRole="button"
                disabled={markCompleteMutation.isPending}
              >
                {markCompleteMutation.isPending ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <AppText style={styles.modalButtonPrimaryText}>Yes, submit</AppText>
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
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 28,
    gap: 18,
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
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeText: {
    fontFamily: 'Manrope_800ExtraBold',
    fontSize: 16,
    color: colors.surface,
  },
  requestContent: {
    flex: 1,
    gap: 2,
  },
  requestTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  requestSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  field: {
    flex: 1,
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  required: {
    color: colors.primary,
  },
  optional: {
    color: colors.textSecondary,
  },
  input: {
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 10,
  },
  inputText: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
  },
  textarea: {
    minHeight: 80,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 15,
    color: colors.navy,
    textAlignVertical: 'top',
  },
  warningNote: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FEF3E6',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  warningNoteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#92400E',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#2E9D65',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: '100%',
    maxWidth: 360,
    padding: 24,
    borderRadius: 20,
    backgroundColor: colors.surface,
    gap: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  modalText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  modalButtons: {
    flexDirection: 'row',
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
    backgroundColor: '#2E9D65',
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
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputTextEditable: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
    paddingVertical: 0,
  },
  pickerModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerCancel: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  pickerDone: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
});
