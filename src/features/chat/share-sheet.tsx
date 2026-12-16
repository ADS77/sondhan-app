import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { toApiError } from '@/api/errors';
import { AppText, BottomSheet, FormError, MenuRow, PrimaryButton, SecondaryButton } from '@/components/ui';
import { canMarkComplete } from '@/features/donations/donation-rules';
import { useBloodRequestDetail } from '@/features/requests/use-blood-requests';
import { useSessionStore } from '@/stores/session-store';
import { spacing } from '@/theme';

import { getHospitalToShare } from './share-options';
import { useShareContact, useShareHospital } from './use-chat';

const SHEET_HEIGHT_PERCENT = 70;

type ShareSheetProps = {
  visible: boolean;
  onClose: () => void;
  chatId: string;
  requestId: string;
  counterpartName: string;
};

/**
 * 22 Share Sheet
 * Design reference: ShareSheet.dc.html
 *
 * Shares the hospital or the user's phone number in a chat. Live location from
 * the design is left out until the app can show and update it.
 */
export function ShareSheet({ visible, onClose, chatId, requestId, counterpartName }: ShareSheetProps) {
  const router = useRouter();
  const profile = useSessionStore((s) => s.profile);
  const { data: request } = useBloodRequestDetail(requestId);
  const [isConfirmingPhone, setIsConfirmingPhone] = useState(false);
  const hospitalMutation = useShareHospital();
  const contactMutation = useShareContact();

  const hospital = getHospitalToShare(request);
  const phone = profile?.phone;
  const firstName = counterpartName.split(' ')[0];
  const isSharing = hospitalMutation.isPending || contactMutation.isPending;
  const error = hospitalMutation.error ?? contactMutation.error;

  const close = () => {
    setIsConfirmingPhone(false);
    hospitalMutation.reset();
    contactMutation.reset();
    onClose();
  };

  const markComplete = () => {
    close();
    router.push({ pathname: '/(activity)/mark-complete', params: { requestId } } as any);
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={close}
      title={isConfirmingPhone ? 'Share your phone number?' : `Share with ${firstName}`}
      snapPoint={SHEET_HEIGHT_PERCENT}
    >
      {error && <FormError message={toApiError(error).message} />}

      {isConfirmingPhone ? (
        <View style={styles.section}>
          <AppText color="textSecondary">
            {firstName} will see {phone} in this chat. This can&apos;t be undone.
          </AppText>
          <PrimaryButton
            label="Share number"
            onPress={() => contactMutation.mutate(chatId, { onSuccess: close })}
            loading={contactMutation.isPending}
          />
          <SecondaryButton
            label="Keep private"
            onPress={() => setIsConfirmingPhone(false)}
            disabled={contactMutation.isPending}
          />
        </View>
      ) : (
        <>
          <MenuRow
            title="Hospital & ward details"
            subtitle={
              hospital
                ? [hospital.name, hospital.notes].filter(Boolean).join(' · ')
                : 'This request has no hospital'
            }
            onPress={() => hospital && hospitalMutation.mutate({ chatId, hospital }, { onSuccess: close })}
            disabled={!hospital || isSharing}
          />
          <MenuRow
            title="My phone number"
            subtitle={phone ? "Only if you're comfortable" : 'Your profile has no phone number'}
            onPress={() => setIsConfirmingPhone(true)}
            disabled={!phone || isSharing}
          />
          {canMarkComplete(request, profile?.id) && (
            <MenuRow
              title="Mark donation as completed"
              subtitle="The requester will be asked to confirm"
              onPress={markComplete}
            />
          )}
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
});
