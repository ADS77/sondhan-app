import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { toApiError } from '@/api/errors';
import { AppCard, AppHeader, AppInput, AppText, ErrorState, FormError, PrimaryButton } from '@/components/ui';
import { DAYS_TO_RATE, MAX_DONATION_TEXT_LENGTH } from '@/features/donations/donation-rules';
import { StarRating } from '@/features/donations/star-rating';
import { useRateDonation } from '@/features/donations/use-donations';
import { colors, spacing } from '@/theme';

/** Lets a donor rate the requester after a confirmed donation. */
export default function RateRequesterScreen() {
  const router = useRouter();
  const { donationId } = useLocalSearchParams<{ donationId?: string }>();
  const rateMutation = useRateDonation();
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');

  const handleSubmit = () => {
    if (!donationId || stars === 0) return;
    rateMutation.mutate({ donationId, body: { rating: stars, review: review.trim() || undefined } });
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Rate the requester" />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {!donationId && (
          <ErrorState title="Nothing to rate" onRetry={() => router.back()} retryLabel="Go back" />
        )}

        {!!donationId && rateMutation.isSuccess && (
          <>
            <AppCard style={styles.card}>
              <AppText variant="h3">Thank you for your rating</AppText>
              <AppText variant="body" color="textSecondary" style={styles.centeredText}>
                You both see your ratings once both of you have rated, or {DAYS_TO_RATE} days after the donation.
              </AppText>
            </AppCard>
            <PrimaryButton label="Done" onPress={() => router.back()} fullWidth />
          </>
        )}

        {!!donationId && !rateMutation.isSuccess && (
          <>
            <AppCard style={styles.card}>
              <AppText variant="h3">How was your experience?</AppText>
              <StarRating value={stars} onChange={setStars} />
              <AppText variant="bodySmall" color="textSecondary" style={styles.centeredText}>
                The requester sees your rating after rating you too, or {DAYS_TO_RATE} days after the donation.
              </AppText>
            </AppCard>
            <AppInput
              label="Comment (optional)"
              value={review}
              onChangeText={setReview}
              maxLength={MAX_DONATION_TEXT_LENGTH}
              placeholder="What went well, or what could be better?"
            />
            {rateMutation.error && <FormError message={toApiError(rateMutation.error).message} />}
            <PrimaryButton
              label="Send rating"
              onPress={handleSubmit}
              disabled={stars === 0}
              loading={rateMutation.isPending}
              fullWidth
            />
          </>
        )}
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
    gap: spacing.lg,
  },
  card: {
    alignItems: 'center',
    gap: spacing.md,
  },
  centeredText: {
    textAlign: 'center',
  },
});
