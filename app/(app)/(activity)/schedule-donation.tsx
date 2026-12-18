import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import {
  getDefaultDonationTime,
  getDonationTimeError,
  isAfterNeededTime,
} from '@/features/requests/donation-time';
import { formatRequestTime, getRequestPlace } from '@/features/requests/request-details';
import { toApiError } from '@/api/errors';
import { AppText, ErrorState, FormError } from '@/components/ui';
import { chatHref } from '@/features/chat/request-chats';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import { useScheduleRequest } from '@/features/invitations/use-invitations';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { colors } from '@/theme';

/**
 * Schedule Donation Screen
 *
 * Donors choose when they donate after accepting a request. The requester can also open it for
 * one of their donors; only then the route has a donorId, and requesterName is the donor's name.
 */

export default function ScheduleDonationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    requestId: string;
    donorId?: string;
    requesterName?: string;
  }>();

  const requestId = params.requestId;
  const requesterName = params.requesterName || 'Requester';

  const [chosenDate, setChosenDate] = useState<Date | null>(null);
  const [timeError, setTimeError] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const { data: request, isLoading, isError, refetch } = useBloodRequestDetail(requestId);
  const scheduleMutation = useScheduleRequest();
  const scheduled = scheduleMutation.isSuccess;

  const neededBy = request?.neededBy;
  const defaultDate = useMemo(() => getDefaultDonationTime({ neededBy }), [neededBy]);
  const scheduledDate = chosenDate ?? defaultDate;

  const setScheduledDate = (date: Date) => {
    setChosenDate(date);
    setTimeError(null);
  };

  const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      // Keep the existing time, just change the date
      const newDate = new Date(selectedDate);
      newDate.setHours(scheduledDate.getHours(), scheduledDate.getMinutes());
      setScheduledDate(newDate);
    }
  };

  const handleTimeChange = (event: DateTimePickerEvent, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      // Keep the existing date, just change the time
      const newDate = new Date(scheduledDate);
      newDate.setHours(selectedTime.getHours(), selectedTime.getMinutes());
      setScheduledDate(newDate);
    }
  };

  const handleSchedule = () => {
    if (!requestId) return;

    const error = getDonationTimeError(scheduledDate);
    setTimeError(error);
    if (error) return;

    scheduleMutation.mutate({
      requestId,
      scheduledTime: scheduledDate.toISOString(),
      donorId: params.donorId,
    });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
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

  // Calculate min date (today) and max date (request expires)
  const minDate = useMemo(() => new Date(), []);
  const maxDate = useMemo(() => {
    const now = new Date();
    return request?.expiresAt ? new Date(request.expiresAt) : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  }, [request]);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError || !request) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ErrorState
          title="Could not load this request"
          onRetry={requestId ? () => void refetch() : () => router.back()}
          retryLabel={requestId ? 'Try again' : 'Go back'}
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
        <AppText style={styles.headerTitle}>Schedule donation</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {!scheduled ? (
            <>
              {/* Request info card */}
              {request && (
                <View style={styles.requestCard}>
                  <View style={styles.bloodGroupBadge}>
                    <AppText style={styles.bloodGroupBadgeText}>{formatBloodGroup(request.bloodGroup)}</AppText>
                  </View>
                  <View style={styles.requestContent}>
                    <AppText style={styles.requestTitle}>
                      {params.donorId ? `Donation by ${requesterName}` : `${requesterName}'s request`}
                    </AppText>
                    <AppText style={styles.requestSubtitle}>
                      {request.requiredQuantity} {request.requiredQuantity === 1 ? 'unit' : 'units'} · {request.location?.city || 'Unknown'}
                    </AppText>
                    {neededBy && (
                      <AppText style={styles.neededBy}>Needed by {formatRequestTime(neededBy)}</AppText>
                    )}
                  </View>
                </View>
              )}

              {/* Info note */}
              <View style={styles.infoNote}>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
                  <Circle cx="12" cy="12" r="9" />
                  <Path d="M12 8v5M12 16h.01" />
                </Svg>
                <AppText style={styles.infoNoteText}>
                  {params.donorId
                    ? `Choose a date and time for the donation. ${requesterName} will be notified.`
                    : neededBy
                      ? 'We filled in the time the requester needs the blood. Change it if another time works better for you. The requester will be notified.'
                      : 'Choose a date and time that works for you. The requester will be notified of your availability.'}
                </AppText>
              </View>

              {/* Date picker */}
              <View style={styles.field}>
                <AppText style={styles.fieldLabel}>Date</AppText>
                <Pressable
                  style={styles.inputWithIcon}
                  onPress={() => setShowDatePicker(true)}
                  accessibilityRole="button"
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Rect x="3" y="5" width="18" height="16" rx="2" />
                    <Path d="M3 10h18M8 3v4M16 3v4" />
                  </Svg>
                  <AppText style={styles.inputText}>{formatDate(scheduledDate)}</AppText>
                </Pressable>
              </View>

              {/* Time picker */}
              <View style={styles.field}>
                <AppText style={styles.fieldLabel}>Time</AppText>
                <Pressable
                  style={styles.inputWithIcon}
                  onPress={() => setShowTimePicker(true)}
                  accessibilityRole="button"
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M12 7v5l3 2" />
                  </Svg>
                  <AppText style={styles.inputText}>{formatTime(scheduledDate)}</AppText>
                </Pressable>
              </View>

              {/* Quick time options */}
              <View style={styles.quickOptionsSection}>
                <AppText style={styles.quickOptionsLabel}>Suggested times</AppText>
                <View style={styles.quickOptions}>
                  {['9:00 AM', '11:00 AM', '2:00 PM', '4:00 PM'].map((time) => {
                    const isSelected = formatTime(scheduledDate) === time;
                    return (
                      <Pressable
                        key={time}
                        style={[styles.quickOption, isSelected && styles.quickOptionSelected]}
                        onPress={() => {
                          const [hourStr, period] = time.split(' ');
                          const [hours, minutes] = hourStr.split(':').map(Number);
                          const newDate = new Date(scheduledDate);
                          let hour = hours;
                          if (period === 'PM' && hours !== 12) hour += 12;
                          if (period === 'AM' && hours === 12) hour = 0;
                          newDate.setHours(hour, minutes);
                          setScheduledDate(newDate);
                        }}
                        accessibilityRole="button"
                      >
                        <AppText style={[styles.quickOptionText, isSelected && styles.quickOptionTextSelected]}>
                          {time}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {isAfterNeededTime(scheduledDate, { neededBy }) && (
                <View style={styles.lateNote} accessibilityLiveRegion="polite">
                  <AppText style={styles.lateNoteText}>
                    This is later than the blood is needed. You can still choose it, but please agree on it in the chat first.
                  </AppText>
                </View>
              )}

              {/* Location info */}
              {request?.location && (
                <View style={styles.locationCard}>
                  <View style={styles.locationIcon}>
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth={1.8}>
                      <Path d="M12 2a7 7 0 0 1 7 7c0 5.25-7 13-7 13S5 14.25 5 9a7 7 0 0 1 7-7z" />
                      <Circle cx="12" cy="9" r="2.5" />
                    </Svg>
                  </View>
                  <View style={styles.locationContent}>
                    <AppText style={styles.locationLabel}>Donation location</AppText>
                    <AppText style={styles.locationText}>
                      {getRequestPlace(request)}
                      {request.location.district ? `, ${request.location.district}` : ''}
                    </AppText>
                  </View>
                </View>
              )}

              {timeError && <FormError message={timeError} />}
              {scheduleMutation.error && <FormError message={toApiError(scheduleMutation.error).message} />}

              {/* Schedule button */}
              <Pressable
                style={[styles.scheduleButton, scheduleMutation.isPending && styles.buttonDisabled]}
                onPress={handleSchedule}
                disabled={scheduleMutation.isPending}
                accessibilityRole="button"
              >
                {scheduleMutation.isPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2}>
                      <Rect x="3" y="5" width="18" height="16" rx="2" />
                      <Path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
                    </Svg>
                    <AppText style={styles.scheduleButtonText}>Confirm schedule</AppText>
                  </>
                )}
              </Pressable>

              <Pressable
                style={styles.skipButton}
                onPress={() => router.back()}
                accessibilityRole="button"
              >
                <AppText style={styles.skipButtonText}>I&apos;ll schedule later</AppText>
              </Pressable>
            </>
          ) : (
            /* Success state */
            <>
              <View style={styles.successCard}>
                <View style={styles.successIcon}>
                  <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={2.5}>
                    <Path d="M5 12l5 5L20 7" />
                  </Svg>
                </View>
                <AppText style={styles.successTitle}>Donation scheduled</AppText>
                <AppText style={styles.successText}>
                  {requesterName} has been notified. {params.donorId ? 'The donation is planned for:' : "You'll donate on:"}
                </AppText>
                <View style={styles.scheduleSummary}>
                  <View style={styles.summaryRow}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                      <Rect x="3" y="5" width="18" height="16" rx="2" />
                      <Path d="M3 10h18M8 3v4M16 3v4" />
                    </Svg>
                    <AppText style={styles.summaryText}>{formatDate(scheduledDate)}</AppText>
                  </View>
                  <View style={styles.summaryRow}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
                      <Circle cx="12" cy="12" r="9" />
                      <Path d="M12 7v5l3 2" />
                    </Svg>
                    <AppText style={styles.summaryText}>{formatTime(scheduledDate)}</AppText>
                  </View>
                </View>
              </View>

              {/* Reminder note */}
              <View style={styles.reminderNote}>
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
                  <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
                </Svg>
                <AppText style={styles.reminderNoteText}>
                  You&apos;ll receive a reminder 2 hours before. You can also chat with {requesterName} if plans change.
                </AppText>
              </View>

              {/* Actions */}
              <Pressable
                style={styles.chatButton}
                onPress={() => router.push(chatHref(requestId, params.donorId) as any)}
                accessibilityRole="button"
              >
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8}>
                  <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                </Svg>
                <AppText style={styles.chatButtonText}>Open chat</AppText>
              </Pressable>

              <Pressable
                style={styles.doneButton}
                onPress={() => router.push('/(activity)' as any)}
                accessibilityRole="button"
              >
                <AppText style={styles.doneButtonText}>Back to activity</AppText>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>

      {/* Date picker modal (iOS) or inline (Android) */}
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
              value={scheduledDate}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
              minimumDate={minDate}
              maximumDate={maxDate}
            />
          </View>
        ) : (
          <DateTimePicker
            value={scheduledDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            minimumDate={minDate}
            maximumDate={maxDate}
          />
        )
      )}

      {/* Time picker modal (iOS) or inline (Android) */}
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
              value={scheduledDate}
              mode="time"
              display="spinner"
              onChange={handleTimeChange}
              minuteInterval={15}
            />
          </View>
        ) : (
          <DateTimePicker
            value={scheduledDate}
            mode="time"
            display="default"
            onChange={handleTimeChange}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 16,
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
  neededBy: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  lateNote: {
    backgroundColor: colors.warningLight,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  lateNoteText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.navy,
  },
  infoNote: {
    flexDirection: 'row',
    gap: 10,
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
    color: colors.textSecondary,
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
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
  quickOptionsSection: {
    gap: 10,
  },
  quickOptionsLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  quickOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFF1F2',
  },
  quickOptionText: {
    fontSize: 14,
    color: colors.navy,
  },
  quickOptionTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFF1F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationContent: {
    flex: 1,
    gap: 2,
  },
  locationLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.navy,
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  scheduleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  skipButton: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  successCard: {
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#F3FAF6',
    borderWidth: 1,
    borderColor: '#BFE3CF',
    alignItems: 'center',
    gap: 12,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: '#BFE3CF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  successText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  scheduleSummary: {
    marginTop: 8,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  reminderNote: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reminderNoteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
  },
  chatButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
  doneButton: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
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
