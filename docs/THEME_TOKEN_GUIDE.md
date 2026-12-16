# Theme Token Usage Guide

This guide documents how to use the design system tokens in React Native components.

---

## Quick Reference

```tsx
import {
  colors,
  spacing,
  radii,
  typography,
  shadows,
  components,
  commonStyles,
} from '@/theme';
```

---

## Colors

Use semantic color tokens instead of hardcoded hex values.

### Do

```tsx
backgroundColor: colors.primary,
color: colors.textPrimary,
borderColor: colors.border,
```

### Don't

```tsx
// BAD - hardcoded colors
backgroundColor: '#D62839',
color: '#1F2937',
borderColor: '#E5E7EB',
```

### Available Color Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `primary` | #D62839 | Primary actions, brand color |
| `primaryDark` | #B71C2B | Pressed states |
| `primaryLight` | #FDECEE | Backgrounds, badges |
| `navy` | #172B4D | Headings, emphasis |
| `textPrimary` | #1F2937 | Body text |
| `textSecondary` | #64748B | Secondary text |
| `textMuted` | #9CA3AF | Muted text |
| `textDisabled` | #D1D5DB | Disabled elements |
| `surface` | #FFFFFF | Card backgrounds |
| `background` | #F8FAFC | Screen backgrounds |
| `border` | #E5E7EB | Default borders |
| `borderStrong` | #D1D5DB | Emphasized borders |
| `success` | #2E9D65 | Success states |
| `warning` | #F4A623 | Warning states |
| `error` | #DC2626 | Error states |

---

## Spacing

Use spacing tokens for all margins, paddings, and gaps.

### Do

```tsx
padding: spacing.base,       // 16px
gap: spacing.md,             // 12px
marginBottom: spacing.xl,    // 24px
```

### Don't

```tsx
// BAD - hardcoded values
padding: 16,
gap: 12,
marginBottom: 24,
```

### Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| `none` | 0 | No spacing |
| `xxs` | 2 | Micro (badge padding) |
| `xs` | 4 | Tight gaps |
| `xs+` | 6 | Small component gaps |
| `sm` | 8 | Standard small gaps |
| `sm+` | 10 | Slightly larger small |
| `md` | 12 | Medium gaps |
| `md+` | 14 | Medium-large gaps |
| `base` | 16 | Default spacing |
| `base+` | 18 | Slightly larger base |
| `lg` | 20 | Screen padding |
| `xl` | 24 | Section gaps |
| `xxl` | 32 | Major sections |
| `xxxl` | 40 | Hero spacing |
| `huge` | 48 | Maximum spacing |

---

## Border Radius

Use radii tokens for all border-radius values.

### Do

```tsx
borderRadius: radii.input,   // 14px - buttons, inputs
borderRadius: radii.lg,      // 16px - cards
borderRadius: radii.full,    // 999px - circular
```

### Don't

```tsx
// BAD - hardcoded values
borderRadius: 14,
borderRadius: 16,
borderRadius: 999,
```

### Radii Scale

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 6 | Small chips, tags |
| `sm` | 8 | Small elements |
| `md` | 12 | Standard cards |
| `input` | 14 | Buttons, inputs |
| `lg` | 16 | Large cards |
| `xl` | 20 | Bottom sheets, modals |
| `full` | 999 | Circular elements |

---

## Typography

Use typography variants from AppText or spread typography tokens.

### Do - Using AppText (Preferred)

```tsx
<AppText variant="h1">Heading</AppText>
<AppText variant="body" color="textSecondary">Body text</AppText>
<AppText variant="label">Label</AppText>
```

### Do - Using tokens directly

```tsx
const styles = StyleSheet.create({
  title: {
    ...typography.h2,
    color: colors.navy,
  },
});
```

### Don't

```tsx
// BAD - hardcoded typography
fontSize: 18,
fontWeight: '700',
fontFamily: 'Manrope_700Bold',
```

### Typography Variants

| Variant | Font | Size | Usage |
|---------|------|------|-------|
| `display` | Manrope 800 | 30 | Hero text |
| `h1` | Manrope 800 | 24 | Page titles |
| `h2` | Manrope 700 | 18 | Section headers |
| `h3` | Inter 600 | 15 | Subsections |
| `bodyLarge` | Inter 400 | 16 | Large body |
| `body` | Inter 400 | 15 | Default body |
| `bodySmall` | Inter 400 | 13 | Small text |
| `label` | Inter 600 | 12 | Labels, overlines |
| `button` | Inter 600 | 15 | Button text |
| `caption` | Inter 400 | 11 | Captions |

---

## Component Tokens

Use component tokens for consistent component dimensions.

### Buttons

```tsx
height: components.button.height,           // 52
height: components.button.heightSmall,      // 40
borderRadius: components.button.radius,     // 14
paddingHorizontal: components.button.horizontalPadding,  // 24
```

### Inputs

```tsx
height: components.input.height,            // 52
borderRadius: components.input.radius,      // 14
paddingHorizontal: components.input.horizontalPadding,   // 14
borderWidth: components.input.borderWidth,  // 1
```

### Cards

```tsx
borderRadius: components.card.radius,       // 16
padding: components.card.padding,           // 16
borderWidth: components.card.borderWidth,   // 1
gap: components.card.gap,                   // 12
```

### Icons

```tsx
width: components.icon.sm,      // 16
width: components.icon.default, // 20
width: components.icon.md,      // 24
width: components.icon.lg,      // 32
```

---

## Common Styles

Import pre-built style patterns for common layouts.

```tsx
import { commonStyles } from '@/theme';

// Layouts
<View style={commonStyles.row}>          // flexDirection: 'row', alignItems: 'center'
<View style={commonStyles.rowBetween}>   // row with space-between
<View style={commonStyles.center}>       // centered both axes

// Gaps
<View style={commonStyles.gapMd}>        // gap: 12
<View style={commonStyles.gapBase}>      // gap: 16

// Cards
<View style={commonStyles.card}>         // Standard card with border
<View style={commonStyles.cardElevated}> // Card with shadow

// Lists
<View style={commonStyles.listItem}>     // Standard list item
<View style={commonStyles.list}>         // List container with gap

// Modals
<View style={commonStyles.modalOverlay}>  // Modal backdrop
<View style={commonStyles.bottomSheet}>   // Bottom sheet container
```

---

## Shadows

Use shadow tokens for elevation.

```tsx
...shadows.sm,  // Subtle elevation
...shadows.md,  // Standard elevation
...shadows.lg,  // Prominent elevation
```

---

## Migration Examples

### Before (Hardcoded)

```tsx
const styles = StyleSheet.create({
  card: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Manrope_700Bold',
    color: '#172B4D',
  },
  button: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

### After (Using Tokens)

```tsx
import { colors, components, spacing, commonStyles, typography } from '@/theme';

const styles = StyleSheet.create({
  card: {
    ...commonStyles.card,
    gap: components.card.gap,
  },
  title: {
    ...typography.h2,
    color: colors.navy,
  },
  button: {
    ...commonStyles.buttonPrimary,
  },
});
```

---

## Best Practices

1. **Never hardcode colors** - Always use `colors.tokenName`
2. **Never hardcode spacing** - Use `spacing.tokenName` for all gaps, padding, margins
3. **Use AppText component** - Prefer `<AppText variant="x">` over manual typography
4. **Use component tokens** - Reference `components.button.height` not `52`
5. **Use common styles** - Import `commonStyles` for layouts and patterns
6. **Keep StyleSheet local** - Define styles at component level, not in shared files
7. **Compose styles** - Combine common styles with spread: `[commonStyles.card, localStyles.custom]`
