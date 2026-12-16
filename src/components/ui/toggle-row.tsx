import { StyleSheet, Switch, View } from 'react-native';

import { colors, components, spacing } from '@/theme';

import { AppText } from './app-text';

interface ToggleRowProps {
  label: string;
  /** What the switch does, when the label alone does not say it. */
  help?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

export function ToggleRow({ label, help, value, onChange, disabled }: ToggleRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="body">{label}</AppText>
        {help && (
          <AppText variant="bodySmall" color="textSecondary">
            {help}
          </AppText>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.surface}
        accessibilityLabel={label}
        accessibilityHint={help}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: components.touchTarget.min,
    paddingVertical: spacing.sm,
  },
  text: {
    flex: 1,
  },
});
