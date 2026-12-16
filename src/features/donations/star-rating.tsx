import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors, spacing } from '@/theme';

type StarRatingProps = {
  /** 0 while nothing is chosen. */
  value: number;
  onChange: (stars: number) => void;
};

const STARS = [1, 2, 3, 4, 5] as const;
const HINTS = ['', 'Poor experience', 'Could be better', 'Good', 'Great experience', 'Excellent!'];
const STAR_PATH =
  'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

/** Five stars to rate the other person after a donation. */
export function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Rating">
        {STARS.map((star) => {
          const isFilled = star <= value;
          return (
            <Pressable
              key={star}
              onPress={() => onChange(star)}
              style={styles.star}
              accessibilityRole="radio"
              accessibilityLabel={`${star} star${star > 1 ? 's' : ''}`}
              accessibilityState={{ checked: star === value }}
            >
              <Svg
                width={32}
                height={32}
                viewBox="0 0 24 24"
                fill={isFilled ? colors.warning : 'none'}
                stroke={isFilled ? colors.warning : colors.borderStrong}
                strokeWidth={1.5}
              >
                <Path d={STAR_PATH} />
              </Svg>
            </Pressable>
          );
        })}
      </View>
      {value > 0 && (
        <AppText variant="bodySmall" color="textSecondary">
          {HINTS[value]}
        </AppText>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  star: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
