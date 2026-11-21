import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { colors, components, type ColorToken } from '@/theme';

const tones = {
  primary: { background: 'primaryLight', text: 'primary' },
  neutral: { background: 'background', text: 'textSecondary' },
  success: { background: 'successLight', text: 'success' },
  warning: { background: 'warningLight', text: 'warning' },
  error: { background: 'errorLight', text: 'error' },
  info: { background: 'infoLight', text: 'info' },
} satisfies Record<string, { background: ColorToken; text: ColorToken }>;

export type StatusBadgeTone = keyof typeof tones;

type StatusBadgeProps = {
  label: string;
  tone?: StatusBadgeTone;
};

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  const palette = tones[tone];

  return (
    <View style={[styles.badge, { backgroundColor: colors[palette.background] }]}>
      <AppText variant="label" color={palette.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: components.badge.radius,
    paddingHorizontal: components.badge.horizontalPadding,
    paddingVertical: components.badge.verticalPadding,
  },
});
