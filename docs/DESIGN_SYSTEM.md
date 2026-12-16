# Sondhan Design System

**Find blood. Save lives.** — Design System v1

Compassionate, calm, trustworthy. Red is reserved for blood-related actions, emergencies and primary CTAs; everything else stays light and quiet.

---

## Table of Contents

1. [Brand Identity](#brand-identity)
2. [Color Palette](#color-palette)
3. [Typography](#typography)
4. [Spacing & Layout](#spacing--layout)
5. [Components](#components)
   - [Buttons](#buttons)
   - [Blood Group Elements](#blood-group-elements)
   - [Form Controls](#form-controls)
   - [Cards](#cards)
   - [Navigation](#navigation)
6. [Status System](#status-system)
7. [Icons](#icons)
8. [Accessibility](#accessibility)

---

## Brand Identity

### Logo

The Sondhan logo features a blood drop with a search magnifier, symbolizing our mission to help find blood donors quickly.

**Usage:**
- Always maintain clear space around the logo
- Minimum size: 48px height
- Primary color: `#D62839` (red)
- Use white version on dark backgrounds

### Name

**Sondhan** (English) | **সন্ধান** (Bengali)

Means "search" or "quest" in Bengali, representing the app's core purpose of helping people find blood donors.

**Typography:**
- English: Manrope 800, 48px
- Bengali: Hind Siliguri 600, 32px, color `#D62839`

### Tagline

"Find blood. Save lives."

---

## Color Palette

### Primary Colors

| Color | Hex | Usage |
|-------|-----|-------|
| **Primary** | `#D62839` | Blood-related actions, emergency CTAs, blood group badges |
| **Secondary (Navy)** | `#172B4D` | Headers, text, secondary buttons, serious content |
| **Accent (Coral)** | `#FF6B6B` | Decorative only - not for interactive elements |

### Semantic Colors

| Color | Hex | Usage |
|-------|-----|-------|
| **Success** | `#2E9D65` | Completed actions, verified status, positive states |
| **Warning** | `#F4A623` | Pending actions, time-sensitive items, caution states |

### Neutral Colors

| Color | Hex | Usage |
|-------|-----|-------|
| **Background** | `#F8FAFC` | App background, light surfaces |
| **Surface** | `#FFFFFF` | Cards, elevated content, overlays |
| **Text Primary** | `#1F2937` | Main text content |
| **Text Secondary (Muted)** | `#64748B` | Supporting text, subtitles, placeholders |
| **Border** | `#E5E7EB` | Dividers, card borders, input borders |

### Color Tints (for backgrounds)

When using colored backgrounds with text, use darker shades to maintain 4.5:1 contrast ratio:

| Base Color | Tint Background | Text Color | Usage |
|------------|-----------------|------------|-------|
| Primary | `#FFF7F8` | `#B01E2E` | Urgent notifications, blood group highlights |
| Primary | `#FDECEE` | `#B01E2E` | Urgent badges, error states |
| Success | `#E6F5ED` | `#1E7A4C` | Success badges, completed states |
| Success | `#F3FAF6` | `#155C39` | Success backgrounds |
| Warning | `#FEF4E2` | `#8A5A06` | Warning badges, pending states |

### Theme Configuration

```tsx
// src/theme/colors.ts
export const colors = {
  primary: '#D62839',
  secondary: '#172B4D',
  accent: '#FF6B6B',
  success: '#2E9D65',
  warning: '#F4A623',

  background: '#F8FAFC',
  surface: '#FFFFFF',

  text: '#1F2937',
  textSecondary: '#64748B',

  border: '#E5E7EB',

  // Semantic
  navy: '#172B4D',
  error: '#B01E2E',

  // Tints
  primaryTint: '#FFF7F8',
  primaryLight: '#FDECEE',
  successTint: '#E6F5ED',
  successLight: '#F3FAF6',
  warningTint: '#FEF4E2',
};
```

---

## Typography

### Font Families

**Manrope** - Display and headings
- Weights: 600 (Semibold), 700 (Bold), 800 (Extrabold)
- Geometric sans-serif with rounded terminals
- Use for: Display text, headings, blood group text, numbers

**Inter** - Body text
- Weights: 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)
- Neutral sans-serif optimized for screens
- Use for: Body text, UI labels, descriptions

**Hind Siliguri** - Bengali script
- Weight: 600 (Semibold)
- Use for: Bengali translations, localized content

### Type Scale

| Style | Font | Size/Line Height | Weight | Usage |
|-------|------|------------------|--------|-------|
| **Display** | Manrope | 30px / 36px | 800 | Hero text, main headings |
| **H1** | Manrope | 24px / 30px | 800 | Page titles |
| **H2** | Manrope | 18px / 24px | 700 | Section headings |
| **H3** | Manrope | 15px / 20px | 600 | Subsection titles, card titles |
| **Body** | Inter | 15px / 22px | 400 | Main body text, descriptions |
| **Small** | Inter | 13px / 18px | 400 | Supporting text, metadata |
| **Overline** | Inter | 12px / 16px | 600 | Section labels, uppercase |

### Typography Utilities

```tsx
// src/theme/typography.ts
export const typography = {
  display: {
    fontFamily: 'Manrope_800Extrabold',
    fontSize: 30,
    lineHeight: 36,
  },
  h1: {
    fontFamily: 'Manrope_800Extrabold',
    fontSize: 24,
    lineHeight: 30,
  },
  h2: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    lineHeight: 24,
  },
  h3: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 15,
    lineHeight: 20,
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
  },
  small: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  overline: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
};
```

---

## Spacing & Layout

### Grid System

Based on **4px** unit:
- 4px
- 8px (gap-2)
- 12px (gap-3)
- 16px (gap-4)
- 20px (gap-5)
- 24px (gap-6)
- 32px (gap-8)
- 48px (gap-12)

### Border Radius

| Size | Value | Usage |
|------|-------|-------|
| Small | 10px | Pills, small chips, badges |
| Medium | 14px | Inputs, medium buttons |
| Large | 16px | Cards, containers |
| XLarge | 20px | Large cards, modals, bottom sheets |
| Rounded | 999px | Circular elements, pills, avatars |

### Touch Targets

Minimum touch target size: **44px × 44px**

Apply to all interactive elements:
- Buttons
- Links
- Form inputs
- Icon buttons
- Toggle switches

### Shadows

Subtle elevation using navy color at 5% opacity:

```tsx
// Light shadow (cards)
shadowColor: '#172B4D',
shadowOffset: { width: 0, height: 1 },
shadowOpacity: 0.05,
shadowRadius: 2,
elevation: 1,

// Medium shadow (floating elements)
shadowColor: '#172B4D',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.05,
shadowRadius: 14,
elevation: 4,
```

### Container Padding

- Screen padding: 20px horizontal
- Card padding: 16px
- Large card padding: 20px
- Section padding: 28px

---

## Components

### Buttons

#### Primary Button

**Usage:** Main call-to-action, blood requests, emergency actions

```tsx
<Pressable style={styles.primaryButton}>
  <AppText style={styles.primaryButtonText}>Request blood</AppText>
</Pressable>

const styles = StyleSheet.create({
  primaryButton: {
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: '#D62839',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
```

#### Navy Button

**Usage:** Secondary important actions (not emergency)

```tsx
navyButton: {
  height: 52,
  paddingHorizontal: 20,
  borderRadius: 14,
  backgroundColor: '#172B4D',
  alignItems: 'center',
  justifyContent: 'center',
},
```

#### Secondary Button

**Usage:** Less important actions, cancel buttons

```tsx
secondaryButton: {
  height: 52,
  paddingHorizontal: 20,
  borderRadius: 14,
  borderWidth: 1.5,
  borderColor: '#E5E7EB',
  backgroundColor: '#FFFFFF',
  alignItems: 'center',
  justifyContent: 'center',
},
secondaryButtonText: {
  fontSize: 16,
  fontWeight: '600',
  color: '#172B4D',
},
```

#### Small Button (40px)

**Usage:** Compact spaces, inline actions

```tsx
smallButton: {
  height: 40,
  paddingHorizontal: 14,
  borderRadius: 10,
  backgroundColor: '#D62839',
  alignItems: 'center',
  justifyContent: 'center',
},
smallButtonText: {
  fontSize: 14,
  fontWeight: '600',
  color: '#FFFFFF',
},
```

#### Text Button

**Usage:** Tertiary actions, links within text

```tsx
textButton: {
  paddingHorizontal: 8,
  paddingVertical: 8,
},
textButtonText: {
  fontSize: 15,
  fontWeight: '600',
  color: '#D62839',
},
```

#### Disabled State

```tsx
disabledButton: {
  backgroundColor: '#E5E7EB',
  opacity: 0.5,
},
disabledButtonText: {
  color: '#94A3B8',
},
```

### Blood Group Elements

#### Large Blood Group Badge (48px)

**Usage:** Donor profiles, request headers

```tsx
<View style={styles.bloodGroupBadgeLarge}>
  <AppText style={styles.bloodGroupBadgeLargeText}>O−</AppText>
</View>

bloodGroupBadgeLarge: {
  width: 48,
  height: 48,
  borderRadius: 14,
  backgroundColor: '#D62839',
  alignItems: 'center',
  justifyContent: 'center',
},
bloodGroupBadgeLargeText: {
  fontFamily: 'Manrope_700Bold',
  fontSize: 16,
  color: '#FFFFFF',
},
```

#### Medium Blood Group Badge (40px)

```tsx
bloodGroupBadge: {
  width: 40,
  height: 40,
  borderRadius: 12,
  backgroundColor: '#D62839',
  alignItems: 'center',
  justifyContent: 'center',
},
bloodGroupBadgeText: {
  fontFamily: 'Manrope_700Bold',
  fontSize: 14,
  color: '#FFFFFF',
},
```

#### Small Blood Group Badge (32px)

```tsx
bloodGroupBadgeSmall: {
  width: 32,
  height: 32,
  borderRadius: 10,
  backgroundColor: '#D62839',
  alignItems: 'center',
  justifyContent: 'center',
},
bloodGroupBadgeSmallText: {
  fontFamily: 'Manrope_700Bold',
  fontSize: 12,
  color: '#FFFFFF',
},
```

#### Blood Group Chips (Selection)

**Usage:** Blood group selectors in forms

```tsx
<View style={styles.bloodGroupChips}>
  {['A+', 'A−', 'B+', 'B−', 'O+', 'O−', 'AB+', 'AB−'].map((group) => (
    <Pressable
      key={group}
      style={[styles.chip, selectedGroup === group && styles.chipActive]}
      onPress={() => setSelectedGroup(group)}
    >
      <AppText style={[styles.chipText, selectedGroup === group && styles.chipTextActive]}>
        {group}
      </AppText>
    </Pressable>
  ))}
</View>

chip: {
  paddingHorizontal: 16,
  paddingVertical: 10,
  borderRadius: 10,
  borderWidth: 1.5,
  borderColor: '#E5E7EB',
  backgroundColor: '#FFFFFF',
},
chipActive: {
  borderColor: '#D62839',
  backgroundColor: '#FFF7F8',
},
chipText: {
  fontFamily: 'Manrope_700Bold',
  fontSize: 15,
  color: '#172B4D',
},
chipTextActive: {
  color: '#D62839',
},
```

#### Verified Badge

**Usage:** Show verified status for donors or organizations

```tsx
<View style={styles.verifiedBadge}>
  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={1.8}>
    <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
    <Path d="m9 12 2 2 4-4" />
  </Svg>
  <AppText style={styles.verifiedText}>Verified</AppText>
</View>

verifiedBadge: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
},
verifiedText: {
  fontSize: 13,
  fontWeight: '500',
  color: '#2E9D65',
},
```

### Form Controls

#### Text Input

```tsx
<TextInput
  style={styles.input}
  placeholder="Enter hospital name"
  placeholderTextColor="#94A3B8"
/>

input: {
  height: 52,
  paddingHorizontal: 14,
  borderRadius: 14,
  borderWidth: 1.5,
  borderColor: '#E5E7EB',
  backgroundColor: '#FFFFFF',
  fontSize: 15,
  color: '#1F2937',
},
inputFocused: {
  borderColor: '#D62839',
},
inputError: {
  borderColor: '#B01E2E',
},
```

#### Stepper (Number Input)

**Usage:** Unit selection, quantity inputs

```tsx
<View style={styles.stepper}>
  <Pressable style={styles.stepperButton} onPress={decrement}>
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#172B4D" strokeWidth={1.8}>
      <Path d="M5 12h14" />
    </Svg>
  </Pressable>
  <AppText style={styles.stepperValue}>2 units</AppText>
  <Pressable style={styles.stepperButton} onPress={increment}>
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#172B4D" strokeWidth={1.8}>
      <Path d="M12 5v14M5 12h14" />
    </Svg>
  </Pressable>
</View>

stepper: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: 56,
  paddingHorizontal: 8,
  borderRadius: 14,
  borderWidth: 1.5,
  borderColor: '#E5E7EB',
  backgroundColor: '#FFFFFF',
},
stepperButton: {
  width: 44,
  height: 44,
  borderRadius: 10,
  alignItems: 'center',
  justifyContent: 'center',
},
stepperValue: {
  fontFamily: 'Manrope_700Bold',
  fontSize: 20,
  color: '#172B4D',
},
```

#### Segmented Control

**Usage:** Toggle between two related options

```tsx
<View style={styles.segmentedControl}>
  <Pressable
    style={[styles.segment, !option && styles.segmentActive]}
    onPress={() => setOption(false)}
  >
    <AppText style={[styles.segmentText, !option && styles.segmentTextActive]}>
      Current location
    </AppText>
  </Pressable>
  <Pressable
    style={[styles.segment, option && styles.segmentActive]}
    onPress={() => setOption(true)}
  >
    <AppText style={[styles.segmentText, option && styles.segmentTextActive]}>
      Choose area
    </AppText>
  </Pressable>
</View>

segmentedControl: {
  flexDirection: 'row',
  padding: 2,
  borderRadius: 10,
  backgroundColor: '#F1F5F9',
},
segment: {
  flex: 1,
  paddingVertical: 8,
  paddingHorizontal: 12,
  borderRadius: 8,
  alignItems: 'center',
},
segmentActive: {
  backgroundColor: '#FFFFFF',
},
segmentText: {
  fontSize: 14,
  fontWeight: '500',
  color: '#64748B',
},
segmentTextActive: {
  fontWeight: '600',
  color: '#172B4D',
},
```

#### Toggle Switch

```tsx
<View style={[styles.toggle, isOn && styles.toggleOn]} />

toggle: {
  width: 44,
  height: 24,
  borderRadius: 999,
  backgroundColor: '#CBD5E1',
  padding: 2,
},
toggleOn: {
  backgroundColor: '#2E9D65',
},
```

#### Checkbox

```tsx
<View style={[styles.checkbox, checked && styles.checkboxChecked]}>
  {checked && (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={3}>
      <Path d="M5 12l5 5L20 7" />
    </Svg>
  )}
</View>

checkbox: {
  width: 24,
  height: 24,
  borderRadius: 6,
  borderWidth: 1.5,
  borderColor: '#E5E7EB',
  backgroundColor: '#FFFFFF',
  alignItems: 'center',
  justifyContent: 'center',
},
checkboxChecked: {
  borderColor: '#D62839',
  backgroundColor: '#D62839',
},
```

#### Filter Pills

**Usage:** Active filters, removable tags

```tsx
<Pressable style={[styles.pill, active && styles.pillActive]}>
  <AppText style={[styles.pillText, active && styles.pillTextActive]}>
    10 km {active && '✕'}
  </AppText>
</Pressable>

pill: {
  paddingHorizontal: 14,
  paddingVertical: 8,
  borderRadius: 999,
  borderWidth: 1,
  borderColor: '#E5E7EB',
  backgroundColor: '#FFFFFF',
},
pillActive: {
  borderColor: '#D62839',
  backgroundColor: '#FFF7F8',
},
pillText: {
  fontSize: 13,
  fontWeight: '600',
  color: '#64748B',
},
pillTextActive: {
  color: '#D62839',
},
```

#### Range Slider

```tsx
<View style={styles.rangeSlider}>
  <View style={styles.rangeTrack} />
  <View style={[styles.rangeFill, { width: `${value}%` }]} />
  <View style={[styles.rangeThumb, { left: `${value}%` }]} />
</View>

rangeSlider: {
  height: 8,
  borderRadius: 999,
  backgroundColor: '#F1F5F9',
  position: 'relative',
},
rangeTrack: {
  position: 'absolute',
  left: 0,
  right: 0,
  top: 0,
  bottom: 0,
  borderRadius: 999,
  backgroundColor: '#F1F5F9',
},
rangeFill: {
  position: 'absolute',
  left: 0,
  top: 0,
  bottom: 0,
  borderRadius: 999,
  backgroundColor: '#D62839',
},
rangeThumb: {
  position: 'absolute',
  top: -4,
  width: 16,
  height: 16,
  borderRadius: 999,
  backgroundColor: '#D62839',
  marginLeft: -8,
},
```

### Cards

#### Basic Card

```tsx
<View style={styles.card}>
  {/* Card content */}
</View>

card: {
  padding: 16,
  borderRadius: 16,
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E5E7EB',
},
```

#### Donor Card (Privacy-Safe)

**Key Elements:**
- 44px avatar with initials
- Name, location, distance
- Blood group badge
- Availability status
- Verified badge
- Action buttons

```tsx
<View style={styles.donorCard}>
  {/* Header row */}
  <View style={styles.donorCardHeader}>
    {/* Avatar */}
    <View style={styles.avatar}>
      <AppText style={styles.avatarText}>TA</AppText>
    </View>

    {/* Info */}
    <View style={styles.donorCardInfo}>
      <View style={styles.donorCardNameRow}>
        <AppText style={styles.donorCardName}>Tanvir A.</AppText>
        <View style={styles.verifiedBadge}>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#2E9D65" strokeWidth={1.8}>
            <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
            <Path d="m9 12 2 2 4-4" />
          </Svg>
          <AppText style={styles.verifiedText}>Verified</AppText>
        </View>
      </View>
      <AppText style={styles.donorCardLocation}>~1.2 km · Dhanmondi</AppText>
      <View style={styles.donorCardBadges}>
        <View style={styles.availableBadge}>
          <AppText style={styles.availableBadgeText}>Available now</AppText>
        </View>
        <View style={styles.countBadge}>
          <AppText style={styles.countBadgeText}>8 verified</AppText>
        </View>
      </View>
    </View>

    {/* Blood group badge */}
    <View style={styles.bloodGroupBadge}>
      <AppText style={styles.bloodGroupBadgeText}>O−</AppText>
    </View>
  </View>

  {/* Footer */}
  <View style={styles.donorCardFooter}>
    <AppText style={styles.donorCardMeta}>Active today</AppText>
    <View style={styles.donorCardActions}>
      <Pressable style={styles.secondaryButtonSmall}>
        <AppText style={styles.secondaryButtonSmallText}>View</AppText>
      </Pressable>
      <Pressable style={styles.primaryButtonSmall}>
        <AppText style={styles.primaryButtonSmallText}>Send request</AppText>
      </Pressable>
    </View>
  </View>
</View>

donorCard: {
  padding: 16,
  borderRadius: 16,
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E5E7EB',
  gap: 14,
},
donorCardFooter: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderTopWidth: 1,
  borderTopColor: '#E5E7EB',
  paddingTop: 12,
},
```

#### Request Card with Timeline

```tsx
<View style={styles.requestCard}>
  {/* Header */}
  <View style={styles.requestCardHeader}>
    <View style={styles.bloodGroupBadge}>
      <AppText style={styles.bloodGroupBadgeText}>O−</AppText>
    </View>
    <View style={styles.requestCardInfo}>
      <AppText style={styles.requestCardTitle}>2 units · Square Hospital</AppText>
      <AppText style={styles.requestCardLocation}>Panthapath · 2.4 km</AppText>
    </View>
    <View style={styles.urgentBadge}>
      <AppText style={styles.urgentBadgeText}>Urgent</AppText>
    </View>
  </View>

  {/* Timeline */}
  <View style={styles.timeline}>
    <View style={[styles.timelineItem, styles.timelineItemDone]}>
      <View style={[styles.timelineDot, styles.timelineDotDone]}>
        <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={3}>
          <Path d="M5 12l5 5L20 7" />
        </Svg>
      </View>
      <AppText style={styles.timelineText}>Searching for donors</AppText>
    </View>
    <View style={[styles.timelineItem, styles.timelineItemCurrent]}>
      <View style={[styles.timelineDot, styles.timelineDotCurrent]} />
      <AppText style={styles.timelineText}>Donor accepted</AppText>
    </View>
    <View style={styles.timelineItem}>
      <View style={styles.timelineDot} />
      <AppText style={[styles.timelineText, styles.timelineTextInactive]}>
        Donation completed
      </AppText>
    </View>
  </View>
</View>

timeline: {
  paddingLeft: 8,
},
timelineItem: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  paddingVertical: 8,
  position: 'relative',
},
timelineDot: {
  width: 16,
  height: 16,
  borderRadius: 999,
  borderWidth: 2,
  borderColor: '#E5E7EB',
  backgroundColor: '#FFFFFF',
  alignItems: 'center',
  justifyContent: 'center',
},
timelineDotDone: {
  borderColor: '#2E9D65',
  backgroundColor: '#2E9D65',
},
timelineDotCurrent: {
  borderColor: '#D62839',
  backgroundColor: '#D62839',
},
```

### Navigation

#### Bottom Navigation Bar

**Height:** 80px
**Icon size:** 24x24px
**Label size:** 11px, weight 600

```tsx
<View style={styles.bottomNav}>
  <Pressable style={[styles.navItem, active && styles.navItemActive]}>
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={active ? '#D62839' : '#64748B'} strokeWidth={1.8}>
      {/* Icon path */}
    </Svg>
    <AppText style={[styles.navLabel, active && styles.navLabelActive]}>Home</AppText>
  </Pressable>
</View>

bottomNav: {
  flexDirection: 'row',
  height: 80,
  backgroundColor: '#FFFFFF',
  borderTopWidth: 1,
  borderTopColor: '#E5E7EB',
},
navItem: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
},
navLabel: {
  fontSize: 11,
  fontWeight: '600',
  color: '#64748B',
},
navLabelActive: {
  color: '#D62839',
},
```

---

## Status System

Status badges communicate request lifecycle and donation states. Every status combines color with text label.

### Status Colors

| Status | Background | Border | Text | Usage |
|--------|------------|--------|------|-------|
| **Navy** | `#EEF2F6` | `#CBD5E1` | `#172B4D` | In progress, submitted, searching |
| **Green** | `#E6F5ED` | `#BFE3CF` | `#2E9D65` | Completed, accepted, verified |
| **Amber** | `#FEF4E2` | `#F7D8A0` | `#8A5A06` | Pending, awaiting confirmation, within 24h |
| **Red** | `#FDECEE` | `#F3B5BC` | `#B01E2E` | Urgent, rejected, error |
| **Gray** | `#F1F5F9` | `#E5E7EB` | `#64748B` | Draft, cancelled, expired |

### Request Lifecycle

1. Draft (gray)
2. Submitted (navy)
3. Searching for donors (navy)
4. Donor contacted (navy)
5. Donor accepted (green)
6. Donation scheduled (navy)
7. Donation completed (green)
8. Awaiting requester confirmation (amber)
9. Verified completed (green)
10. Cancelled / Expired (gray)

### Status Badge Component

```tsx
<View style={[styles.statusBadge, styles[`statusBadge${status}`]]}>
  <AppText style={[styles.statusBadgeText, styles[`statusBadgeText${status}`]]}>
    {label}
  </AppText>
</View>

statusBadge: {
  paddingHorizontal: 10,
  paddingVertical: 6,
  borderRadius: 999,
  borderWidth: 1,
},
statusBadgeNavy: {
  backgroundColor: '#EEF2F6',
  borderColor: '#CBD5E1',
},
statusBadgeTextNavy: {
  fontSize: 13,
  fontWeight: '600',
  color: '#172B4D',
},
statusBadgeGreen: {
  backgroundColor: '#E6F5ED',
  borderColor: '#BFE3CF',
},
statusBadgeTextGreen: {
  fontSize: 13,
  fontWeight: '600',
  color: '#2E9D65',
},
// ... other status variants
```

---

## Icons

### Icon System

**Library:** react-native-svg (inline SVGs)
**Style:** Outlined (stroked), not filled
**Stroke width:** 1.8px
**Stroke cap:** Round
**Size:** 20x20px (default), 16px (small), 24px (large)

### Common Icons

```tsx
// Home
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
</Svg>

// Search
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Circle cx="11" cy="11" r="7" />
  <Path d="m20 20-3.5-3.5" />
</Svg>

// Blood drop
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
</Svg>

// Location
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
  <Circle cx="12" cy="10" r="2.5" />
</Svg>

// Check / Verified
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="M5 12l5 5L20 7" />
</Svg>

// Shield (verified)
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
  <Path d="m9 12 2 2 4-4" />
</Svg>

// Back / Chevron left
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="m15 18-6-6 6-6" />
</Svg>

// Forward / Chevron right
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="m9 18 6-6-6-6" />
</Svg>

// Close / X
<Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
  <Path d="M18 6 6 18M6 6l12 12" />
</Svg>
```

---

## Accessibility

### Color Contrast

All text must meet WCAG AA standards (4.5:1 for normal text, 3:1 for large text):

- Primary on white: ✓ Passes
- Navy on white: ✓ Passes
- Success on white: ✓ Passes
- Warning on white: ✓ Passes

For colored backgrounds, use darker text shades:
- `#B01E2E` on `#FFF7F8` (primary tints)
- `#1E7A4C` on `#E6F5ED` (success tints)
- `#8A5A06` on `#FEF4E2` (warning tints)

### Touch Targets

Minimum 44px × 44px for all interactive elements.

### Screen Reader Support

- Use semantic HTML/accessibility props
- Provide `accessibilityLabel` for icon-only buttons
- Use `accessibilityRole` for interactive elements
- Announce dynamic content changes
- Support keyboard navigation

### Focus States

Add visible focus indicators:

```tsx
buttonFocused: {
  borderWidth: 2,
  borderColor: '#D62839',
  shadowColor: '#D62839',
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.3,
  shadowRadius: 4,
  elevation: 2,
},
```

---

## Implementation Example

```tsx
// src/theme/index.ts
export { colors } from './colors';
export { typography } from './typography';
export { spacing } from './spacing';

// Usage in components
import { colors, typography, spacing } from '@/theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.navy,
    marginBottom: spacing.md,
  },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

---

## Resources

- **Design Files:** `/docs/design/*.dc.html`
- **Color Tokens:** `/src/theme/colors.ts`
- **Typography:** `/src/theme/typography.ts`
- **Components:** `/src/components/ui/`
- **Icons:** react-native-svg (inline)

---

## Related Documentation

- [State Patterns](./STATE_PATTERNS.md) - Empty, loading, and error states
- [Component Library](./COMPONENTS.md) - Reusable UI components
- [API Documentation](../src/api/README.md) - API integration patterns
