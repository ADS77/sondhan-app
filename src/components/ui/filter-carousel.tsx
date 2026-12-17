import { useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutRectangle,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, radii, spacing, typography } from '@/theme';

import { AppText } from './app-text';

const FADE_WIDTH = 32;

interface FilterOption<T extends string> {
  value: T;
  /** How many items this filter shows. */
  count?: number;
}

interface FilterCarouselProps<T extends string> {
  options: FilterOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

/** One row of filters to swipe through. The chosen one moves to the middle; a faded edge means there is more. */
export function FilterCarousel<T extends string>({ options, selected, onSelect }: FilterCarouselProps<T>) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const pillLayouts = useRef(new Map<T, LayoutRectangle>());
  const [offset, setOffset] = useState(0);
  const [viewWidth, setViewWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);

  const select = (value: T) => {
    onSelect(value);
    const pill = pillLayouts.current.get(value);
    if (pill) {
      scrollRef.current?.scrollTo({ x: Math.max(0, pill.x + pill.width / 2 - viewWidth / 2), animated: true });
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setOffset(event.nativeEvent.contentOffset.x);

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        onLayout={(event) => setViewWidth(event.nativeEvent.layout.width)}
        onContentSizeChange={setContentWidth}
      >
        {options.map(({ value, count }) => {
          const isSelected = value === selected;
          return (
            <Pressable
              key={value}
              style={[styles.pill, isSelected && styles.pillSelected]}
              onPress={() => select(value)}
              onLayout={(event) => pillLayouts.current.set(value, event.nativeEvent.layout)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={count === undefined ? value : `${value}, ${count}`}
            >
              <AppText style={[styles.label, isSelected && styles.labelSelected]}>{value}</AppText>
              {count !== undefined && (
                <AppText style={[styles.count, isSelected && styles.countSelected]}>{count}</AppText>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      {offset > spacing.lg && <EdgeFade side="left" />}
      {offset + viewWidth < contentWidth - spacing.lg && <EdgeFade side="right" />}
    </View>
  );
}

function EdgeFade({ side }: { side: 'left' | 'right' }) {
  const gradientId = `filter-fade-${side}`;
  return (
    <View style={[styles.fade, side === 'left' ? styles.fadeLeft : styles.fadeRight]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.background} stopOpacity={side === 'left' ? 1 : 0} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={side === 'left' ? 0 : 1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  // The row takes the height of its pills, also with a larger text size
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  content: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pillSelected: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  label: {
    ...typography.body,
    color: colors.navy,
  },
  labelSelected: {
    color: colors.textInverse,
  },
  count: {
    ...typography.body,
    color: colors.textSecondary,
  },
  countSelected: {
    color: colors.textInverse,
  },
  fade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: FADE_WIDTH,
  },
  fadeLeft: {
    left: 0,
  },
  fadeRight: {
    right: 0,
  },
});
