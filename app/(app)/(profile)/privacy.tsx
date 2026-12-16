import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { toApiError } from '@/api/errors';
import { AppText, FormError, LoadingState, SecondaryButton } from '@/components/ui';
import { YourData } from '@/features/account/your-data';
import { PrivacySwitches } from '@/features/privacy/privacy-switches';
import { formatBlockedDate } from '@/features/safety/safety-rules';
import { useBlockedUsers, useUnblockUser } from '@/features/safety/use-safety';
import { colors } from '@/theme';

/**
 * 32 Privacy Screen
 * Design reference: Privacy.dc.html
 *
 * What others can see, the people the user blocked, and the user's own data.
 * The design's "last active" and "verified only" options are left out: the
 * server shares no activity, and every confirmed account is verified.
 */
export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Privacy</AppText>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          <View style={styles.infoNote}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.textSecondary}
              strokeWidth={1.8}
              style={styles.shield}
            >
              <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
            </Svg>
            <AppText style={styles.infoNoteText}>
              Other people see your blood group, city and approximate location. Your email, address, exact
              location and last donation are never shown, and your phone number only when you share it in a chat.
            </AppText>
          </View>

          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>What others see</AppText>
            <PrivacySwitches />
          </View>

          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Blocked people</AppText>
            <BlockedPeople />
          </View>

          <View style={styles.section}>
            <AppText style={styles.sectionLabel}>Your data</AppText>
            <YourData />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function BlockedPeople() {
  const { data: blocked, error, isLoading, refetch } = useBlockedUsers();
  const unblockMutation = useUnblockUser();

  if (isLoading) {
    return <LoadingState message="Loading..." />;
  }
  if (!blocked) {
    return (
      <>
        <FormError message={toApiError(error).message} />
        <SecondaryButton label="Try again" onPress={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      {unblockMutation.error && <FormError message={toApiError(unblockMutation.error).message} />}
      <View style={styles.list}>
        {blocked.length === 0 && (
          <View style={styles.listItem}>
            <AppText style={styles.emptyText}>You haven&apos;t blocked anyone.</AppText>
          </View>
        )}
        {blocked.map((person) => (
          <View key={person.userId} style={styles.listItem}>
            <View style={styles.listItemContent}>
              <AppText>{person.username}</AppText>
              <AppText variant="caption" color="textSecondary">
                {formatBlockedDate(person.blockedAt)}
              </AppText>
            </View>
            <SecondaryButton
              label="Unblock"
              onPress={() => unblockMutation.mutate(person.userId)}
              loading={unblockMutation.isPending && unblockMutation.variables === person.userId}
            />
          </View>
        ))}
      </View>
    </>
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
  listItemContent: {
    flex: 1,
    gap: 2,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  headerSpacer: {
    width: 44,
  },
  shield: {
    marginTop: 2,
  },
});
