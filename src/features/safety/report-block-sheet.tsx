import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { toApiError } from '@/api/errors';
import type { ReportReason } from '@/api/safety-api';
import { AppText, BottomSheet, FormError, MenuRow, PrimaryButton, SecondaryButton } from '@/components/ui';
import { spacing } from '@/theme';

import { REPORT_REASONS } from './safety-rules';
import { useBlockUser, useReportUser } from './use-safety';

const SHEET_HEIGHT_PERCENT = 80;

type ReportBlockSheetProps = {
  visible: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
  /** Set when reporting from a conversation, so the report refers to it. */
  chatId?: string;
  onBlocked?: () => void;
};

type Step = 'menu' | 'report' | 'reported' | 'block';

const TITLES: Record<Step, string> = {
  menu: 'Report or block',
  report: 'What happened?',
  reported: 'Report sent',
  block: 'Block this person?',
};

/** Reports or blocks another person. A block is confirmed first; nothing happens on the first tap. */
export function ReportBlockSheet({
  visible,
  onClose,
  userId,
  userName,
  chatId,
  onBlocked,
}: ReportBlockSheetProps) {
  const [step, setStep] = useState<Step>('menu');
  const reportMutation = useReportUser();
  const blockMutation = useBlockUser();

  const close = () => {
    setStep('menu');
    reportMutation.reset();
    blockMutation.reset();
    onClose();
  };

  const report = (reason: ReportReason) =>
    reportMutation.mutate({ userId, reason, chatId }, { onSuccess: () => setStep('reported') });

  const block = () =>
    blockMutation.mutate(userId, {
      onSuccess: () => {
        close();
        onBlocked?.();
      },
    });

  return (
    <BottomSheet visible={visible} onClose={close} title={TITLES[step]} snapPoint={SHEET_HEIGHT_PERCENT}>
      {step === 'menu' && (
        <>
          <MenuRow
            title={`Report ${userName}`}
            subtitle="Our team looks at it. They are not told who reported them."
            onPress={() => setStep('report')}
          />
          <MenuRow
            title={`Block ${userName}`}
            subtitle="You can't contact or find each other any more."
            onPress={() => setStep('block')}
            destructive
          />
        </>
      )}

      {step === 'report' && (
        <>
          {reportMutation.error && <FormError message={toApiError(reportMutation.error).message} />}
          {REPORT_REASONS.map(({ value, label }) => (
            <MenuRow
              key={value}
              title={label}
              onPress={() => report(value)}
              disabled={reportMutation.isPending}
            />
          ))}
        </>
      )}

      {step === 'reported' && (
        <View style={styles.section} accessibilityLiveRegion="polite">
          <AppText color="textSecondary">
            Thank you. You can also block {userName} so they can&apos;t contact you.
          </AppText>
          <SecondaryButton label={`Block ${userName}`} onPress={() => setStep('block')} />
          <PrimaryButton label="Done" onPress={close} />
        </View>
      )}

      {step === 'block' && (
        <View style={styles.section}>
          <AppText color="textSecondary">
            You and {userName} won&apos;t be able to message, invite or find each other. A donation you
            already agreed on is not cancelled. You can unblock them in Profile › Privacy.
          </AppText>
          {blockMutation.error && <FormError message={toApiError(blockMutation.error).message} />}
          <PrimaryButton label="Block" onPress={block} loading={blockMutation.isPending} />
          <SecondaryButton label="Keep" onPress={close} disabled={blockMutation.isPending} />
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
});
