import { useState, type ReactNode } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { AppText } from './app-text';
import { colors, components, spacing, typography } from '@/theme';

type AppInputProps = TextInputProps & {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  /** Interactive element rendered inside the field, e.g. a visibility toggle. */
  rightAccessory?: ReactNode;
};

export function AppInput({
  label,
  error,
  helperText,
  required = false,
  rightAccessory,
  style,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const [focused, setFocused] = useState(false);
  const message = error ?? helperText;

  return (
    <View style={styles.container}>
      <AppText variant="body" color="textSecondary">
        {required ? `${label} *` : label}
      </AppText>

      <View style={styles.inputWrapper}>
        <TextInput
          {...rest}
          accessibilityLabel={error ? `${label}. Error: ${error}` : label}
          placeholderTextColor={colors.textDisabled}
          style={[
            styles.input,
            rightAccessory ? styles.inputWithAccessory : null,
            { borderColor: error ? colors.error : focused ? colors.primary : colors.border },
            style,
          ]}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
      </View>

      {message ? (
        <AppText
          variant="bodySmall"
          color={error ? 'error' : 'textSecondary'}
          style={styles.message}
          accessibilityLiveRegion="polite"
        >
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  inputWrapper: {
    justifyContent: 'center',
  },
  input: {
    height: components.input.height,
    borderRadius: components.input.radius,
    borderWidth: components.input.borderWidth,
    backgroundColor: colors.surface,
    paddingHorizontal: components.input.horizontalPadding,
    color: colors.textPrimary,
    ...typography.bodyLarge,
  },
  inputWithAccessory: {
    paddingRight: spacing.huge,
  },
  accessory: {
    position: 'absolute',
    right: spacing.md,
  },
  message: {
    paddingHorizontal: spacing.xs,
  },
});
