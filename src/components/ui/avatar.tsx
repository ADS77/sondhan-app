import { Image, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

type Size = 'sm' | 'default' | 'lg';

type AvatarProps = {
  /** Full name or identifier for generating initials */
  name: string;

  /** Optional image URL. If provided, displays image instead of initials */
  imageUrl?: string | null;

  /** Size variant of the avatar */
  size?: Size;

  /** Show verification badge overlay */
  verified?: boolean;

  /** Custom style overrides for the container */
  style?: ViewStyle;
};

/**
 * Avatar component displaying user initials or profile image.
 *
 * Features:
 * - Generates initials from name (first + last initial)
 * - Supports profile image URLs
 * - Optional verification badge overlay
 * - Multiple size variants (sm: 44px, default: 56px, lg: 80px)
 * - Deterministic background colors based on name hash
 *
 * @example
 * <Avatar name="Farhana Ahmed" size="default" verified />
 * <Avatar name="Donor #4821" imageUrl="https://..." />
 */
export function Avatar({ name, imageUrl, size = 'default', verified, style }: AvatarProps) {
  const sizeStyle = sizeStyles[size];
  const initials = getInitials(name);
  const backgroundColor = getBackgroundColor(name);

  return (
    <View style={[styles.container, sizeStyle.container, style]}>
      <View style={[styles.circle, sizeStyle.circle, { backgroundColor }]}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <AppText style={[styles.initials, sizeStyle.initials]}>{initials}</AppText>
        )}
      </View>

      {verified && (
        <View style={[styles.verificationBadge, sizeStyle.verificationBadge]}>
          <View style={styles.verificationCircle}>
            {/* Checkmark icon - simple implementation */}
            <AppText style={styles.checkmark}>✓</AppText>
          </View>
        </View>
      )}
    </View>
  );
}

/**
 * Extract initials from a name string.
 * Takes first character of first word and first character of last word.
 */
function getInitials(name: string): string {
  if (!name) return '?';

  const cleaned = name.trim();
  const words = cleaned.split(/\s+/);

  if (words.length === 1) {
    // Single word: take first two characters
    return words[0].substring(0, 2).toUpperCase();
  }

  // Multiple words: first + last initial
  const firstInitial = words[0][0];
  const lastInitial = words[words.length - 1][0];

  return (firstInitial + lastInitial).toUpperCase();
}

/**
 * Generate a consistent background color for a name using a simple hash.
 * Ensures the same name always gets the same color.
 */
function getBackgroundColor(name: string): string {
  const avatarColors = [
    colors.primaryLight,
    colors.successLight,
    colors.infoLight,
    colors.warningLight,
    '#E6F5ED', // Light green
    '#FDECEE', // Light red
    '#EAF2FF', // Light blue
    '#FFF7E6', // Light amber
  ];

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % avatarColors.length;
  return avatarColors[index];
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  circle: {
    borderRadius: radii.full,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  initials: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  verificationBadge: {
    position: 'absolute',
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verificationCircle: {
    backgroundColor: colors.success,
    borderRadius: radii.full,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: colors.textInverse,
    fontSize: 10,
    fontWeight: 'bold',
  },
});

const sizeStyles = {
  sm: StyleSheet.create({
    container: {
      width: 44,
      height: 44,
    },
    circle: {
      width: 44,
      height: 44,
    },
    initials: {
      fontSize: 16,
      lineHeight: 20,
    },
    verificationBadge: {
      bottom: -2,
      right: -2,
      width: 16,
      height: 16,
      padding: 2,
    },
  }),
  default: StyleSheet.create({
    container: {
      width: 56,
      height: 56,
    },
    circle: {
      width: 56,
      height: 56,
    },
    initials: {
      fontSize: 20,
      lineHeight: 24,
    },
    verificationBadge: {
      bottom: -2,
      right: -2,
      width: 20,
      height: 20,
      padding: 2,
    },
  }),
  lg: StyleSheet.create({
    container: {
      width: 80,
      height: 80,
    },
    circle: {
      width: 80,
      height: 80,
    },
    initials: {
      fontSize: 28,
      lineHeight: 32,
    },
    verificationBadge: {
      bottom: 0,
      right: 0,
      width: 24,
      height: 24,
      padding: 3,
    },
  }),
};
