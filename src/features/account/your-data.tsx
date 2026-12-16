import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { toApiError } from '@/api/errors';
import { AppText, BottomSheet, FormError, PrimaryButton, SecondaryButton } from '@/components/ui';
import { spacing } from '@/theme';

import { useDataExport, useDeleteAccount } from './use-account';

/** Lets people take their data with them, or delete their account. */
export function YourData() {
  const dataExport = useDataExport();
  const [confirming, setConfirming] = useState(false);

  return (
    <View style={styles.container}>
      <AppText variant="bodySmall" color="textSecondary">
        The download holds your profile, requests, donations, points and blocked people. Keep it somewhere private.
      </AppText>
      {dataExport.error && <FormError message={toApiError(dataExport.error).message} />}
      <SecondaryButton
        label="Download my data"
        onPress={() => dataExport.mutate()}
        loading={dataExport.isPending}
        fullWidth
      />
      <SecondaryButton label="Delete account" onPress={() => setConfirming(true)} fullWidth />
      <DeleteAccountSheet visible={confirming} onClose={() => setConfirming(false)} />
    </View>
  );
}

function DeleteAccountSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const deletion = useDeleteAccount();

  const close = () => {
    if (deletion.isPending) {
      return;
    }
    deletion.reset();
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={close} title="Delete your account?" snapPoint={80} scrollable={false}>
      <View style={styles.container}>
        <AppText variant="body">This cannot be undone.</AppText>
        <AppText variant="body" color="textSecondary">
          Your name, contact details, location, documents and sign-ins are deleted. Your open requests are cancelled,
          and requests you accepted go back to other donors.
        </AppText>
        <AppText variant="body" color="textSecondary">
          People you chatted with keep the messages, shown as from a deleted user.
        </AppText>
        {deletion.error && <FormError message={toApiError(deletion.error).message} />}
        <PrimaryButton
          label="Delete my account"
          onPress={() => deletion.mutate()}
          loading={deletion.isPending}
          fullWidth
        />
        <SecondaryButton label="Keep my account" onPress={close} disabled={deletion.isPending} fullWidth />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
});
