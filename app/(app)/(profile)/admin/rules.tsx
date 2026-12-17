import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { RewardRule } from '@/features/admin/admin-api';
import { AppCard, AppText } from '@/components/ui';
import { AdminList } from '@/features/admin/admin-list';
import { formatMinutes } from '@/features/admin/admin-rules';
import { useRewardRules } from '@/features/admin/use-admin';
import { getRewardTitle } from '@/features/rewards/reward-texts';
import { spacing } from '@/theme';

function describe(rule: RewardRule): string | null {
  if (!rule.enabled) return 'Switched off';
  return rule.limitMinutes ? `Within ${formatMinutes(rule.limitMinutes)}` : null;
}

/** What people get points for, and how many. */
export default function RulesScreen() {
  const router = useRouter();
  const rules = useRewardRules();

  return (
    <AdminList
      title="Reward rules"
      intro="A change counts from now on. Points people already have stay as they are."
      emptyTitle="No rules"
      query={rules}
      getKey={(rule) => rule.code}
      renderItem={(rule) => (
        <Pressable
          onPress={() => router.push(`/(profile)/admin/rule/${rule.code}` as any)}
          accessibilityRole="button"
        >
          <AppCard style={styles.row}>
            <View style={styles.text}>
              <AppText variant="h3">{getRewardTitle(rule.code)}</AppText>
              {describe(rule) && (
                <AppText variant="bodySmall" color="textSecondary">
                  {describe(rule)}
                </AppText>
              )}
            </View>
            <AppText variant="h3" color={rule.enabled ? 'successDark' : 'textMuted'} numeric>
              {rule.points}
            </AppText>
          </AppCard>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
  },
});
