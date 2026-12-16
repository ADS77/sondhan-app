import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

type ProfileLinkProps = {
  label: string;
  onPress: () => void;
  /** Shapes drawn in a 24 by 24 box. */
  icon: ReactNode;
  /** Short text before the arrow, such as a number. */
  value?: string | number;
};

/** One row on the profile screen that opens another screen. */
export function ProfileLink({ label, onPress, icon, value }: ProfileLinkProps) {
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button">
      <View style={styles.icon}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
          {icon}
        </Svg>
      </View>
      <AppText style={styles.label}>{label}</AppText>
      {value !== undefined && (
        <View style={styles.value}>
          <AppText style={styles.valueText}>{value}</AppText>
        </View>
      )}
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth={1.8}>
        <Path d="m9 18 6-6-6-6" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
  },
  value: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  valueText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
});
