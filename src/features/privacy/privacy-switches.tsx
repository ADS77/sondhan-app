import { StyleSheet, View } from 'react-native';

import { toApiError } from '@/api/errors';
import type { PrivacySettings } from '@/api/privacy-api';
import { FormError, LoadingState, SecondaryButton, ToggleRow } from '@/components/ui';
import { colors, components, radii, spacing } from '@/theme';

import { usePrivacySettings, useUpdatePrivacy } from './use-privacy';

const SWITCHES: { key: keyof PrivacySettings; label: string; help: string }[] = [
  {
    key: 'discoverable',
    label: 'Let people find me',
    help: 'Off: you are not in donor searches, get no alerts about new requests and cannot be invited.',
  },
  {
    key: 'showName',
    label: 'Show my name',
    help: 'Off: you appear as "Donor #1234" until you accept a request.',
  },
  {
    key: 'showDonationCount',
    label: 'Show my donation count',
    help: 'It helps people who need blood trust your profile.',
  },
];

/** What other people can see of this donor. Every switch is saved at once. */
export function PrivacySwitches() {
  const { data: settings, error, isLoading, refetch } = usePrivacySettings();
  const update = useUpdatePrivacy();

  if (isLoading) {
    return <LoadingState message="Loading..." />;
  }
  if (!settings) {
    return (
      <>
        <FormError message={toApiError(error).message} />
        <SecondaryButton label="Try again" onPress={() => void refetch()} />
      </>
    );
  }

  const shown = update.isPending ? { ...settings, ...update.variables } : settings;
  return (
    <>
      {update.error && <FormError message={toApiError(update.error).message} />}
      <View style={styles.card}>
        {SWITCHES.map(({ key, label, help }) => (
          <ToggleRow
            key={key}
            label={label}
            help={help}
            value={shown[key]}
            onChange={(value) => update.mutate({ [key]: value })}
            disabled={update.isPending}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderWidth: components.border.default,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
