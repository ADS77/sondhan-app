import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

import { colors, components, shadows, spacing, typography } from '@/theme';

import { AppText } from './app-text';

type Position = 'bottom-right' | 'bottom-center';

type FABProps = {
  /** Icon element to display (e.g., from react-native-vector-icons) */
  icon: ReactNode;

  /** Optional label text to display next to icon */
  label?: string;

  /** Callback when FAB is pressed */
  onPress: () => void;

  /** Position on screen */
  position?: Position;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Floating Action Button (FAB) component.
 *
 * Primary call-to-action button that floats above content.
 * Used for important actions like "Create Request", "Add Donor", etc.
 *
 * Features:
 * - Prominent visual design with shadow
 * - Icon + optional label
 * - Positioned at bottom-right or bottom-center
 * - Press feedback animation
 * - Respects safe area insets
 *
 * @example
 * <FAB
 *   icon={<PlusIcon />}
 *   label="Request blood"
 *   onPress={() => navigation.navigate('CreateRequest')}
 *   position="bottom-right"
 * />
 */
export function FAB({ icon, label, onPress, position = 'bottom-right', style }: FABProps) {
  const positionStyle = position === 'bottom-center' ? styles.positionCenter : styles.positionRight;
  const isExtended = !!label;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        positionStyle,
        isExtended && styles.containerExtended,
        pressed && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label || 'Action button'}
    >
      <View style={styles.iconContainer}>{icon}</View>
      {label && <AppText style={styles.label}>{label}</AppText>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    backgroundColor: colors.primary,
    borderRadius: components.fab.radius,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minWidth: components.fab.size,
    minHeight: components.fab.size,
    ...shadows.lg,
  },
  containerExtended: {
    paddingHorizontal: spacing.lg,
  },
  positionRight: {
    bottom: spacing.xxl,
    right: components.fab.offset,
  },
  positionCenter: {
    bottom: spacing.xxl,
    left: '50%',
    transform: [{ translateX: -(components.fab.size / 2) }],
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  iconContainer: {
    width: components.icon.md,
    height: components.icon.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    ...typography.button,
    color: colors.textInverse,
  },
});
