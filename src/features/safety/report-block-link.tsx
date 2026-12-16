import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';

import { ReportBlockSheet } from './report-block-sheet';

const MIN_TOUCH_HEIGHT = 48;

type ReportBlockLinkProps = {
  userId: string;
  userName: string;
};

/** "Report or block" at the end of a screen about one person. Leaves the screen once they are blocked. */
export function ReportBlockLink({ userId, userName }: ReportBlockLinkProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Pressable
        style={styles.link}
        onPress={() => setIsOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Report or block ${userName}`}
      >
        <AppText variant="caption" color="textSecondary">
          Report or block
        </AppText>
      </Pressable>
      <ReportBlockSheet
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        userId={userId}
        userName={userName}
        onBlocked={() => router.back()}
      />
    </>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: MIN_TOUCH_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
