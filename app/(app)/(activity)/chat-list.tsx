import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 20 Chat List Screen
 * Design reference: ChatList.dc.html
 *
 * List of active and archived chats with donors/requesters.
 */

type ChatItem = {
  id: string;
  initials: string;
  name: string;
  online: boolean;
  time: string;
  message: string;
  isUnread: boolean;
  bloodGroup: string;
  requestInfo: string;
  unreadCount: number;
};

const ACTIVE_CHATS: ChatItem[] = [
  {
    id: '1',
    initials: 'TA',
    name: 'Tanvir A.',
    online: true,
    time: '2:48 PM',
    message: 'I have arrived at the hospital.',
    isUnread: true,
    bloodGroup: 'O−',
    requestInfo: 'SDN-1874 · Square Hospital · donor',
    unreadCount: 2,
  },
  {
    id: '2',
    initials: 'NJ',
    name: 'Nusrat J.',
    online: false,
    time: '11:02 AM',
    message: 'You: See you tomorrow at 9.',
    isUnread: false,
    bloodGroup: 'B+',
    requestInfo: 'Popular Medical · you are donating',
    unreadCount: 0,
  },
  {
    id: '3',
    initials: 'RH',
    name: 'Rakib H.',
    online: false,
    time: 'Yesterday',
    message: 'Donation marked complete — please confirm.',
    isUnread: false,
    bloodGroup: 'B+',
    requestInfo: 'SDN-1873 · DMCH · donor',
    unreadCount: 0,
  },
];

const ARCHIVED_CHATS: ChatItem[] = [
  {
    id: '4',
    initials: 'SR',
    name: 'Sumaiya R.',
    online: false,
    time: 'Aug',
    message: 'Thank you for helping.',
    isUnread: false,
    bloodGroup: 'B+',
    requestInfo: 'Ibn Sina · verified · archived',
    unreadCount: 0,
  },
];

export default function ChatListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [tab, setTab] = useState<'active' | 'archived'>('active');

  const chats = tab === 'active' ? ACTIVE_CHATS : ARCHIVED_CHATS;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Chats</AppText>
        <View style={{ width: 44 }} />
      </View>

      {/* Segmented control */}
      <View style={styles.segmentContainer}>
        <View style={styles.segmentedControl}>
          <Pressable
            style={[styles.segment, tab === 'active' && styles.segmentActive]}
            onPress={() => setTab('active')}
            accessibilityRole="button"
          >
            <AppText style={[styles.segmentText, tab === 'active' && styles.segmentTextActive]}>
              Active{' '}
              <View style={styles.inlineCount}>
                <AppText style={styles.inlineCountText}>3</AppText>
              </View>
            </AppText>
          </Pressable>
          <Pressable
            style={[styles.segment, tab === 'archived' && styles.segmentActive]}
            onPress={() => setTab('archived')}
            accessibilityRole="button"
          >
            <AppText style={[styles.segmentText, tab === 'archived' && styles.segmentTextActive]}>
              Archived
            </AppText>
          </Pressable>
        </View>
      </View>

      {/* Chat list */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {chats.map((chat) => (
            <Pressable
              key={chat.id}
              style={styles.chatCard}
              onPress={() => router.push(`/(activity)/chat/${chat.id}` as any)}
              accessibilityRole="button"
            >
              {/* Avatar with online indicator */}
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <AppText style={styles.avatarText}>{chat.initials}</AppText>
                </View>
                {chat.online && <View style={styles.onlineIndicator} />}
              </View>

              {/* Chat content */}
              <View style={styles.chatContent}>
                <View style={styles.chatHeader}>
                  <AppText style={styles.chatName}>{chat.name}</AppText>
                  <AppText style={styles.chatTime}>{chat.time}</AppText>
                </View>
                <AppText style={[styles.chatMessage, chat.isUnread && styles.chatMessageUnread]}>
                  {chat.message}
                </AppText>
                <View style={styles.chatFooter}>
                  <View style={styles.bloodGroupBadgeTiny}>
                    <AppText style={styles.bloodGroupBadgeTinyText}>{chat.bloodGroup}</AppText>
                  </View>
                  <AppText style={styles.requestInfo}>{chat.requestInfo}</AppText>
                </View>
              </View>

              {/* Unread count badge */}
              {chat.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <AppText style={styles.unreadBadgeText}>{chat.unreadCount}</AppText>
                </View>
              )}
            </Pressable>
          ))}

          {/* Footer note */}
          <AppText style={styles.footerNote}>
            Chats open only after a donor accepts, and are archived when the request closes.
          </AppText>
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
  segmentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: colors.surface,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 2,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentActive: {
    backgroundColor: colors.surface,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    fontWeight: '600',
    color: colors.navy,
  },
  inlineCount: {
    backgroundColor: '#FDECEE',
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 4,
  },
  inlineCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 32,
    gap: 8,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: colors.surface,
  },
  onlineIndicator: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: '#2E9D65',
    borderWidth: 2,
    borderColor: '#fff',
  },
  chatContent: {
    flex: 1,
    gap: 3,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  chatTime: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  chatMessage: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  chatMessageUnread: {
    color: '#1F2937',
    fontWeight: '600',
  },
  chatFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  bloodGroupBadgeTiny: {
    width: 28,
    height: 22,
    borderRadius: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloodGroupBadgeTinyText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 11,
    color: colors.surface,
  },
  requestInfo: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.surface,
  },
  footerNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
});
