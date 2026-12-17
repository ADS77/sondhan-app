import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Circle, Path } from 'react-native-svg';

import { PENDING_DOCUMENTS_LIMIT } from '@/features/admin/admin-api';
import { AppHeader } from '@/components/ui';
import {
  useDisputes,
  usePendingDocuments,
  useRepeatedPairs,
  useReports,
  useSuspendedPeople,
} from '@/features/admin/use-admin';
import { ProfileLink } from '@/features/profile/profile-link';
import { colors, components, spacing } from '@/theme';

export default function AdminScreen() {
  const router = useRouter();
  const { data: documents } = usePendingDocuments();
  const { data: disputes } = useDisputes();
  const { data: reports } = useReports();
  const { data: suspended } = useSuspendedPeople();
  const { data: pairs } = useRepeatedPairs();
  const open = (screen: string) => router.push(`/(profile)/admin/${screen}` as any);

  return (
    <View style={styles.container}>
      <AppHeader title="Admin" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.links}>
          <ProfileLink
            label="Check documents"
            onPress={() => open('documents')}
            value={documents?.length === PENDING_DOCUMENTS_LIMIT ? `${PENDING_DOCUMENTS_LIMIT}+` : documents?.length}
            icon={<Path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 14l2 2 4-4" />}
          />
          <ProfileLink
            label="Disputed donations"
            onPress={() => open('disputes')}
            value={disputes?.length}
            icon={<Path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />}
          />
          <ProfileLink
            label="Reported people"
            onPress={() => open('reports')}
            value={reports?.length}
            icon={<Path d="M5 21V4M5 4h12l-2 4 2 4H5" />}
          />
          <ProfileLink
            label="Suspended accounts"
            onPress={() => open('suspended')}
            value={suspended?.length}
            icon={
              <>
                <Circle cx="12" cy="12" r="9" />
                <Path d="m5.6 5.6 12.8 12.8" />
              </>
            }
          />
          <ProfileLink
            label="Repeated donations"
            onPress={() => open('repeated-pairs')}
            value={pairs?.length}
            icon={<Path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />}
          />
          <ProfileLink
            label="Find someone"
            onPress={() => open('people')}
            icon={
              <>
                <Circle cx="11" cy="11" r="7" />
                <Path d="m20 20-4-4" />
              </>
            }
          />
          <ProfileLink
            label="Reward rules"
            onPress={() => open('rules')}
            icon={<Path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4M14 4v4M6 10v4M12 16v4" />}
          />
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
  body: {
    padding: spacing.lg,
  },
  links: {
    borderRadius: components.card.radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
});
