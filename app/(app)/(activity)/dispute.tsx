import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 27 Dispute Screen
 * Design reference: Dispute.dc.html
 *
 * Report problem screen for disputing a donation completion with two states: form and submitted.
 */

const REASON_OPTIONS = [
  'Donor never arrived',
  "Hospital didn't accept the donation",
  'Fewer units than stated',
  'Something else',
];

export default function DisputeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedReason, setSelectedReason] = useState(1);
  const [details, setDetails] = useState(
    "The donor came to the hospital but the blood bank said the donation couldn't go ahead today."
  );
  const [clarification, setClarification] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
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
        <AppText style={styles.headerTitle}>Report a problem</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Donor info card */}
          <View style={styles.donorCard}>
            <View style={styles.avatar}>
              <AppText style={styles.avatarText}>RH</AppText>
            </View>
            <View style={styles.donorInfo}>
              <AppText style={styles.donorName}>Rakib H. · SDN-24-01873</AppText>
              <AppText style={styles.donorDetails}>Marked complete today, 1:40 PM · DMCH</AppText>
            </View>
          </View>

          {/* Form state */}
          {!submitted && (
            <>
              {/* Reason selection */}
              <View style={styles.field}>
                <AppText style={styles.fieldLabel}>
                  What went wrong? <AppText style={styles.required}>*</AppText>
                </AppText>
                <View style={styles.reasonList}>
                  {REASON_OPTIONS.map((reason, index) => (
                    <Pressable
                      key={index}
                      style={styles.reasonItem}
                      onPress={() => setSelectedReason(index)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selectedReason === index }}
                    >
                      <View style={[styles.radioButton, selectedReason === index && styles.radioButtonSelected]}>
                        {selectedReason === index && <View style={styles.radioButtonInner} />}
                      </View>
                      <AppText style={styles.reasonText}>{reason}</AppText>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Details textarea */}
              <View style={styles.field}>
                <AppText style={styles.fieldLabel}>
                  Details <AppText style={styles.optional}>(optional)</AppText>
                </AppText>
                <TextInput
                  style={styles.textarea}
                  value={details}
                  onChangeText={setDetails}
                  multiline
                  numberOfLines={3}
                  placeholder="Provide more details…"
                  placeholderTextColor={colors.textSecondary}
                />
              </View>

              {/* Evidence upload button */}
              <Pressable style={styles.uploadButton} accessibilityRole="button">
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth={1.8}>
                  <Path d="M12 15V3m-5 5 5-5 5 5M4 17v3h16v-3" />
                </Svg>
                <AppText style={styles.uploadButtonText}>Add evidence (optional)</AppText>
              </Pressable>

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
                  The donation stays <AppText style={{ fontWeight: '600' }}>disputed</AppText> and won&apos;t count as
                  verified. Rakib can add his side, and Sondhan support reviews both within 48 h. Be kind —
                  misunderstandings are common.
                </AppText>
              </View>

              <View style={{ flex: 1 }} />

              {/* Submit button */}
              <Pressable style={styles.submitButton} onPress={handleSubmit} accessibilityRole="button">
                <AppText style={styles.submitButtonText}>Submit report</AppText>
              </Pressable>
            </>
          )}

          {/* Submitted state */}
          {submitted && (
            <>
              {/* Status card with timeline */}
              <View style={styles.statusCard}>
                <View style={styles.statusHeader}>
                  <AppText style={styles.statusTitle}>Completion status</AppText>
                  <View style={styles.disputedBadge}>
                    <AppText style={styles.disputedBadgeText}>Disputed</AppText>
                  </View>
                </View>

                <View style={styles.timeline}>
                  <View style={styles.timelineItem}>
                    <View style={[styles.timelineDot, styles.timelineDotCompleted]}>
                      <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3}>
                        <Path d="M5 12l5 5L20 7" />
                      </Svg>
                    </View>
                    <View style={styles.timelineContent}>
                      <AppText style={styles.timelineTitle}>Submitted by donor</AppText>
                      <AppText style={styles.timelineSubtitle}>Today, 1:40 PM</AppText>
                    </View>
                  </View>

                  <View style={[styles.timelineItem, styles.timelineItemWarning]}>
                    <View style={[styles.timelineDot, styles.timelineDotWarning]} />
                    <View style={styles.timelineContent}>
                      <AppText style={styles.timelineTitle}>Disputed by you</AppText>
                      <AppText style={styles.timelineSubtitle}>&quot;{REASON_OPTIONS[selectedReason]}&quot; · just now</AppText>
                    </View>
                  </View>

                  <View style={styles.timelineItem}>
                    <View style={styles.timelineDot} />
                    <View style={styles.timelineContent}>
                      <AppText style={styles.timelineTitle}>Waiting for donor&apos;s clarification</AppText>
                      <AppText style={styles.timelineSubtitle}>Rakib has 48 h to respond</AppText>
                    </View>
                  </View>

                  <View style={styles.timelineItem}>
                    <View style={styles.timelineDot} />
                    <View style={styles.timelineContent}>
                      <AppText style={[styles.timelineTitle, styles.timelineTitleInactive]}>
                        Resolved · verified or rejected
                      </AppText>
                    </View>
                  </View>
                </View>
              </View>

              {/* Clarification textarea */}
              <View style={styles.field}>
                <AppText style={styles.fieldLabel}>Add a clarification</AppText>
                <TextInput
                  style={[styles.textarea, { height: 80 }]}
                  value={clarification}
                  onChangeText={setClarification}
                  multiline
                  placeholder="Anything else support should know…"
                  placeholderTextColor={colors.textSecondary}
                />
              </View>

              <View style={{ flex: 1 }} />

              {/* Back to request button */}
              <Pressable
                style={styles.backToRequestButton}
                onPress={() => router.push('/(requests)/SDN-24-01873' as any)}
                accessibilityRole="button"
              >
                <AppText style={styles.backToRequestButtonText}>Back to request</AppText>
              </Pressable>
            </>
          )}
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
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 28,
    gap: 16,
  },
  donorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: colors.surface,
  },
  donorInfo: {
    flex: 1,
    gap: 2,
  },
  donorName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  donorDetails: {
    fontSize: 12,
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
  required: {
    color: colors.primary,
  },
  optional: {
    color: colors.textSecondary,
  },
  reasonList: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.navy,
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.navy,
  },
  reasonText: {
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
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    backgroundColor: colors.surface,
    gap: 8,
  },
  uploadButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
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
  statusCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  disputedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FEF3E6',
  },
  disputedBadgeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#D97706',
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
  },
  timelineItemWarning: {
    // Orange warning state styling
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  timelineDotCompleted: {
    borderColor: '#2E9D65',
    backgroundColor: '#2E9D65',
  },
  timelineDotWarning: {
    borderColor: '#F59E0B',
    backgroundColor: '#F59E0B',
  },
  timelineContent: {
    flex: 1,
    gap: 2,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  timelineTitleInactive: {
    color: '#64748B',
  },
  timelineSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  backToRequestButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToRequestButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
  },
});
