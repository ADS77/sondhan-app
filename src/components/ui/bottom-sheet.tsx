import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import type { ReactNode } from 'react';

import { colors, components, shadows, spacing } from '@/theme';

import { AppText } from './app-text';

type BottomSheetProps = {
  /** Whether the bottom sheet is visible */
  visible: boolean;

  /** Callback when the sheet should be closed */
  onClose: () => void;

  /** Optional title displayed at the top */
  title?: string;

  /** Content to render inside the sheet */
  children: ReactNode;

  /** Snap point as percentage of screen height (default: 50%) */
  snapPoint?: number;

  /** Whether content should be scrollable */
  scrollable?: boolean;

  /** Custom style overrides for the content container */
  style?: ViewStyle;
};

/**
 * Bottom sheet modal component with backdrop.
 *
 * Features:
 * - Slides up from bottom with smooth animation
 * - Semi-transparent backdrop
 * - Dismissible by tapping backdrop or close handle
 * - Optional title header
 * - Scrollable content support
 * - Configurable snap point (height)
 *
 * Used for filters, action sheets, confirmations, and form inputs.
 *
 * @example
 * <BottomSheet
 *   visible={showFilters}
 *   onClose={() => setShowFilters(false)}
 *   title="Search Filters"
 *   snapPoint={70}
 * >
 *   <FilterContent />
 * </BottomSheet>
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  snapPoint = 50,
  scrollable = true,
  style,
}: BottomSheetProps) {
  const maxHeight = `${snapPoint}%`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        {/* Backdrop */}
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />

        {/* Sheet content */}
        <View style={[styles.sheetContainer, { maxHeight }, style]}>
          {/* Handle indicator */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Title header */}
          {title && (
            <View style={styles.titleContainer}>
              <AppText variant="h2">{title}</AppText>
            </View>
          )}

          {/* Content */}
          {scrollable ? (
            <ScrollView
              style={styles.contentScroll}
              contentContainerStyle={styles.contentScrollContainer}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={styles.contentStatic}>{children}</View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  sheetContainer: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: components.modal.radius,
    borderTopRightRadius: components.modal.radius,
    paddingBottom: spacing.xl,
    ...shadows.lg,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: spacing.xxs,
    backgroundColor: colors.border,
  },
  titleContainer: {
    paddingHorizontal: components.modal.padding,
    paddingBottom: components.modal.headerPadding,
    borderBottomWidth: components.border.default,
    borderBottomColor: colors.border,
  },
  contentScroll: {
    flex: 1,
  },
  contentScrollContainer: {
    paddingHorizontal: components.modal.padding,
    paddingTop: spacing.base,
    paddingBottom: spacing.lg,
  },
  contentStatic: {
    paddingHorizontal: components.modal.padding,
    paddingTop: spacing.base,
    paddingBottom: spacing.lg,
  },
});
