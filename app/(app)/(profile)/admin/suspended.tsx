import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { AppCard, AppText } from '@/components/ui';
import { AdminList } from '@/features/admin/admin-list';
import { formatDate } from '@/features/admin/admin-rules';
import { useSuspendedPeople } from '@/features/admin/use-admin';

/** Everyone who can't sign in at the moment, latest first. */
export default function SuspendedPeopleScreen() {
  const router = useRouter();
  const people = useSuspendedPeople();

  return (
    <AdminList
      title="Suspended accounts"
      emptyTitle="Nobody is suspended"
      query={people}
      getKey={(person) => person.userId}
      renderItem={(person) => (
        <Pressable
          onPress={() => router.push(`/(profile)/admin/account/${person.userId}` as any)}
          accessibilityRole="button"
        >
          <AppCard>
            <AppText variant="h3">{person.name}</AppText>
            <AppText>{person.reason}</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Since {formatDate(person.suspendedAtEpochMs)}
            </AppText>
          </AppCard>
        </Pressable>
      )}
    />
  );
}
