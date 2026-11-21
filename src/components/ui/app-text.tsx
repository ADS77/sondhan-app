import { Text, type TextProps } from 'react-native';

import { colors, tabularNumbers, typography, type ColorToken, type TypographyToken } from '@/theme';

type AppTextProps = TextProps & {
  variant?: TypographyToken;
  color?: ColorToken;
  align?: 'left' | 'center' | 'right';
  /** Use for numbers that should not shift width as they change. */
  numeric?: boolean;
};

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  align,
  numeric = false,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        typography[variant],
        { color: colors[color] },
        align ? { textAlign: align } : null,
        numeric ? tabularNumbers : null,
        style,
      ]}
    />
  );
}
