import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './app-text';
import { colors, components, typography } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

type InternalButtonProps = ButtonProps & {
  variant: 'primary' | 'secondary';
};

function AppButton({
  label,
  onPress,
  variant,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}: InternalButtonProps) {
  const isDisabled = disabled || loading;
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        pressed && !isDisabled ? (isPrimary ? styles.primaryPressed : styles.secondaryPressed) : null,
        isDisabled ? (isPrimary ? styles.primaryDisabled : styles.secondaryDisabled) : null,
        fullWidth ? styles.fullWidth : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={isPrimary ? colors.textInverse : colors.primary} />
      ) : (
        <AppText
          variant="button"
          color={isDisabled ? 'textDisabled' : isPrimary ? 'textInverse' : 'primary'}
          style={styles.label}
        >
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

type VariantButtonProps = Omit<ButtonProps, 'variant'>;

export function PrimaryButton(props: VariantButtonProps) {
  return <AppButton {...props} variant="primary" />;
}

export function SecondaryButton(props: VariantButtonProps) {
  return <AppButton {...props} variant="secondary" />;
}

const styles = StyleSheet.create({
  base: {
    height: components.button.height,
    minWidth: components.button.minTouchTarget,
    borderRadius: components.button.radius,
    paddingHorizontal: components.button.horizontalPadding,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    backgroundColor: colors.primaryDark,
  },
  primaryDisabled: {
    backgroundColor: colors.border,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  secondaryPressed: {
    backgroundColor: colors.primaryLight,
  },
  secondaryDisabled: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  label: {
    ...typography.button,
    textAlign: 'center',
  },
});
