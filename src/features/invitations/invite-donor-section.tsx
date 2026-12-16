import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { toApiError } from '@/api/errors';
import { AppText, FormError, PrimaryButton, SecondaryButton } from '@/components/ui';
import { formatBloodGroup } from '@/features/profile/blood-group';
import { useMyRequests } from '@/features/requests/use-blood-requests';
import { colors, radii, spacing } from '@/theme';

import { getInviteNotice, getRequestsToInviteTo } from './invitation-rules';
import { useSendInvitations } from './use-invitations';

const REQUESTS_TO_CHECK = 50;

type InviteDonorSectionProps = {
  donorId: string;
  donorFirstName: string;
  isAvailable: boolean;
  /** Set when the donor was found for a specific request; otherwise the user picks one. */
  requestId?: string;
};

/** Invites a donor to one of the user's open requests, or offers to create one. */
export function InviteDonorSection({
  donorId,
  donorFirstName,
  isAvailable,
  requestId,
}: InviteDonorSectionProps) {
  const router = useRouter();
  const [isPicking, setIsPicking] = useState(false);
  const inviteMutation = useSendInvitations();

  const invite = (targetRequestId: string) =>
    inviteMutation.mutate({ requestId: targetRequestId, donorIds: [donorId] });

  if (!isAvailable) {
    return (
      <AppText variant="caption" color="textSecondary" style={styles.centered}>
        {donorFirstName} isn&apos;t available to donate right now.
      </AppText>
    );
  }

  const notice = inviteMutation.isSuccess ? getInviteNotice(inviteMutation.data.length) : null;
  if (notice) {
    const invitedTo = inviteMutation.variables?.requestId;
    return (
      <View style={[styles.notice, notice.sent && styles.noticeSent]} accessibilityLiveRegion="polite">
        <AppText>{notice.message}</AppText>
        <SecondaryButton label="View request" onPress={() => router.push(`/(requests)/${invitedTo}` as any)} />
      </View>
    );
  }

  return (
    <View style={styles.section}>
      {inviteMutation.error && <FormError message={toApiError(inviteMutation.error).message} />}
      {isPicking && !requestId ? (
        <RequestPicker onPick={invite} disabled={inviteMutation.isPending} />
      ) : (
        <PrimaryButton
          label="Send blood request"
          onPress={() => (requestId ? invite(requestId) : setIsPicking(true))}
          loading={inviteMutation.isPending}
          fullWidth
        />
      )}
    </View>
  );
}

function RequestPicker({ onPick, disabled }: { onPick: (requestId: string) => void; disabled: boolean }) {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useMyRequests(0, REQUESTS_TO_CHECK);

  if (isLoading) {
    return <ActivityIndicator color={colors.primary} />;
  }
  if (isError) {
    return (
      <View style={styles.section}>
        <FormError message="Couldn't load your requests." />
        <SecondaryButton label="Try again" onPress={() => void refetch()} />
      </View>
    );
  }

  const requests = getRequestsToInviteTo(data?.data);
  if (requests.length === 0) {
    return (
      <View style={styles.notice}>
        <AppText>You have no open blood request. Create one first, then invite donors to it.</AppText>
        <PrimaryButton label="Create request" onPress={() => router.push('/(requests)/create' as any)} />
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <AppText style={styles.pickerTitle}>Which request is this for?</AppText>
      {requests.map((request) => {
        const title = `${formatBloodGroup(request.bloodGroup)} · ${request.remainingUnits} still needed`;
        const place = request.hospitalName || request.location.city;
        return (
          <Pressable
            key={request.id}
            style={[styles.option, disabled && styles.optionDisabled]}
            onPress={() => onPick(request.id)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            accessibilityLabel={`Invite to request ${title}, ${place}`}
          >
            <AppText style={styles.optionTitle}>{title}</AppText>
            <AppText variant="caption" color="textSecondary">
              {place}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  centered: {
    textAlign: 'center',
  },
  notice: {
    gap: spacing.md,
    padding: spacing.base,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  noticeSent: {
    borderColor: colors.success,
  },
  pickerTitle: {
    fontWeight: '600',
    color: colors.navy,
  },
  option: {
    gap: spacing.xs,
    padding: spacing.base,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionTitle: {
    fontWeight: '600',
    color: colors.navy,
  },
});
