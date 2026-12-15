import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 34 Community Screen
 * Design reference: Community.dc.html
 *
 * Community hub with Learn, Events, and Campaigns tabs.
 */

type TabType = 'Learn' | 'Events' | 'Campaigns';

type EventType = {
  id: string;
  day: string;
  month: string;
  title: string;
  location: string;
  time: string;
  attendees: number;
  isGoing: boolean;
};

type CampaignType = {
  id: string;
  title: string;
  description: string;
  progress: number;
  goal: string;
  type: 'pledge' | 'awareness';
};

const EVENTS: EventType[] = [
  {
    id: '1',
    day: '15',
    month: 'Dec',
    title: 'Blood Donation Camp · Dhanmondi',
    location: 'Dhanmondi Lake Park',
    time: '9:00 AM – 2:00 PM',
    attendees: 42,
    isGoing: false,
  },
  {
    id: '2',
    day: '22',
    month: 'Dec',
    title: 'Community Awareness Walk',
    location: 'Ramna Park',
    time: '7:00 AM – 10:00 AM',
    attendees: 128,
    isGoing: true,
  },
];

const CAMPAIGNS: CampaignType[] = [
  {
    id: '1',
    title: '1000 Units by New Year',
    description: 'Help us reach 1000 verified donations before 2027',
    progress: 0.73,
    goal: '730 / 1000 donations',
    type: 'pledge',
  },
  {
    id: '2',
    title: 'Rare Blood Donor Registry',
    description: 'Join the registry for rare blood types (A−, B−, O−, AB−)',
    progress: 0.45,
    goal: '225 / 500 donors',
    type: 'awareness',
  },
];

const LEARN_ITEMS = [
  {
    icon: 'M5 12l5 5L20 7',
    iconColor: '#E6F5ED',
    title: 'Who can donate?',
    subtitle: 'Age 18–60 · weight 50+ kg · healthy',
  },
  {
    icon: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
    iconColor: '#FDECEE',
    title: 'How often can I donate?',
    subtitle: 'Every 90–120 days for whole blood',
  },
  {
    icon: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',
    iconColor: '#EEF2F6',
    title: 'Is it safe?',
    subtitle: 'Yes · sterile single-use equipment only',
  },
  {
    icon: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    iconColor: '#FEF3E6',
    title: 'What to do before donating?',
    subtitle: 'Eat well · stay hydrated · rest',
  },
];

export default function CommunityScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('Learn');
  const [events, setEvents] = useState<EventType[]>(EVENTS);

  const toggleAttendance = (eventId: string) => {
    setEvents(
      events.map((event) => {
        if (event.id === eventId) {
          return {
            ...event,
            isGoing: !event.isGoing,
            attendees: event.isGoing ? event.attendees - 1 : event.attendees + 1,
          };
        }
        return event;
      })
    );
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
        <AppText style={styles.headerTitle}>Community</AppText>
        <View style={{ width: 44 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['Learn', 'Events', 'Campaigns'] as TabType[]).map((tab) => (
          <Pressable
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab }}
          >
            <AppText style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</AppText>
          </Pressable>
        ))}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Learn Tab */}
          {activeTab === 'Learn' && (
            <>
              {/* First-time donor guide */}
              <View style={styles.guideCard}>
                <View style={styles.guideIcon}>
                  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={1.8}>
                    <Circle cx="12" cy="12" r="9" />
                    <Path d="M12 8v4M12 16h.01" />
                  </Svg>
                </View>
                <View style={styles.guideContent}>
                  <AppText style={styles.guideTitle}>First time donating?</AppText>
                  <AppText style={styles.guideText}>
                    Read our complete guide on what to expect, how to prepare, and what happens after.
                  </AppText>
                </View>
                <Pressable style={styles.guideButton} accessibilityRole="button">
                  <AppText style={styles.guideButtonText}>Read guide</AppText>
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2}>
                    <Path d="m9 18 6-6-6-6" />
                  </Svg>
                </Pressable>
              </View>

              {/* Donation basics */}
              <AppText style={styles.sectionLabel}>Donation basics</AppText>
              <View style={styles.list}>
                {LEARN_ITEMS.map((item, index) => (
                  <Pressable
                    key={index}
                    style={styles.learnItem}
                    accessibilityRole="button"
                  >
                    <View style={[styles.learnIcon, { backgroundColor: item.iconColor }]}>
                      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                        <Path d={item.icon} />
                      </Svg>
                    </View>
                    <View style={styles.learnContent}>
                      <AppText style={styles.learnTitle}>{item.title}</AppText>
                      <AppText style={styles.learnSubtitle}>{item.subtitle}</AppText>
                    </View>
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                      <Path d="m9 18 6-6-6-6" />
                    </Svg>
                  </Pressable>
                ))}
              </View>

              {/* Disclaimer */}
              <View style={styles.disclaimer}>
                <AppText style={styles.disclaimerText}>
                  Always follow the blood bank&apos;s medical assessment. These are general guidelines only.
                </AppText>
              </View>
            </>
          )}

          {/* Events Tab */}
          {activeTab === 'Events' && (
            <>
              <AppText style={styles.sectionLabel}>Upcoming events</AppText>
              <View style={styles.eventsGrid}>
                {events.map((event) => (
                  <View key={event.id} style={styles.eventCard}>
                    {/* Date badge */}
                    <View style={styles.dateBadge}>
                      <AppText style={styles.dateBadgeDay}>{event.day}</AppText>
                      <AppText style={styles.dateBadgeMonth}>{event.month}</AppText>
                    </View>

                    <View style={styles.eventContent}>
                      <AppText style={styles.eventTitle}>{event.title}</AppText>

                      {/* Location */}
                      <View style={styles.eventMeta}>
                        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                          <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                          <Circle cx="12" cy="10" r="2.5" />
                        </Svg>
                        <AppText style={styles.eventMetaText}>{event.location}</AppText>
                      </View>

                      {/* Time */}
                      <View style={styles.eventMeta}>
                        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                          <Circle cx="12" cy="12" r="9" />
                          <Path d="M12 7v5l3 2" />
                        </Svg>
                        <AppText style={styles.eventMetaText}>{event.time}</AppText>
                      </View>

                      {/* Attendees and RSVP */}
                      <View style={styles.eventFooter}>
                        <View style={styles.attendeesRow}>
                          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                            <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M15 3a4 4 0 0 1 0 7.9" />
                          </Svg>
                          <AppText style={styles.attendeesText}>{event.attendees} going</AppText>
                        </View>
                        <Pressable
                          style={[styles.rsvpButton, event.isGoing && styles.rsvpButtonActive]}
                          onPress={() => toggleAttendance(event.id)}
                          accessibilityRole="button"
                        >
                          <AppText style={[styles.rsvpButtonText, event.isGoing && styles.rsvpButtonTextActive]}>
                            {event.isGoing ? "Going ✓" : "I'll attend"}
                          </AppText>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Campaigns Tab */}
          {activeTab === 'Campaigns' && (
            <>
              <AppText style={styles.sectionLabel}>Active campaigns</AppText>
              <View style={styles.campaignsGrid}>
                {CAMPAIGNS.map((campaign) => (
                  <View key={campaign.id} style={styles.campaignCard}>
                    <AppText style={styles.campaignTitle}>{campaign.title}</AppText>
                    <AppText style={styles.campaignDescription}>{campaign.description}</AppText>

                    {/* Progress bar */}
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${campaign.progress * 100}%` }]} />
                    </View>

                    <View style={styles.campaignFooter}>
                      <AppText style={styles.campaignGoal}>{campaign.goal}</AppText>
                      <Pressable style={styles.campaignButton} accessibilityRole="button">
                        <AppText style={styles.campaignButtonText}>
                          {campaign.type === 'pledge' ? 'Pledge to donate' : 'Learn more'}
                        </AppText>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#64748B',
  },
  tabTextActive: {
    fontWeight: '600',
    color: colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    padding: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 16,
  },
  guideCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.navy,
    gap: 12,
  },
  guideIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideContent: {
    gap: 6,
  },
  guideTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.surface,
  },
  guideText: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  guideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    gap: 6,
  },
  guideButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.surface,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  learnItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  learnIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  learnContent: {
    flex: 1,
    gap: 2,
  },
  learnTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.navy,
  },
  learnSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  disclaimer: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
  },
  disclaimerText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#64748B',
  },
  eventsGrid: {
    gap: 16,
  },
  eventCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  dateBadge: {
    width: 56,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dateBadgeDay: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: colors.primary,
  },
  dateBadgeMonth: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  eventContent: {
    flex: 1,
    gap: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.navy,
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eventMetaText: {
    fontSize: 13,
    color: '#64748B',
  },
  eventFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  attendeesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  attendeesText: {
    fontSize: 13,
    color: '#64748B',
  },
  rsvpButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rsvpButtonActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF7F8',
  },
  rsvpButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  rsvpButtonTextActive: {
    color: colors.primary,
  },
  campaignsGrid: {
    gap: 16,
  },
  campaignCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  campaignTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  campaignDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
  },
  progressBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  campaignFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  campaignGoal: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  campaignButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  campaignButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
});
