# State Patterns Documentation

This document describes the empty, loading, and error state patterns used throughout the Sondhan mobile app. These patterns ensure a consistent user experience when dealing with async operations, empty data, and error scenarios.

## Table of Contents

1. [Empty States](#empty-states)
2. [Loading States](#loading-states)
3. [Error States](#error-states)
4. [Implementation Examples](#implementation-examples)

---

## Empty States

Empty states are shown when a search or query returns no results. They should provide helpful suggestions and alternative actions.

### Design Specifications

**Visual Structure:**
- Large circular icon container (140px diameter)
  - Background: `#FFFFFF`
  - Border: `1.5px dashed #CBD5E1`
  - Icon: 56x56px, stroke color `#94A3B8`, stroke width `1.6`
- Heading (h2): 20px font, Manrope 700, navy color
- Description text: 14px font, gray color
- Action list with icons
- Primary CTA button at bottom

**Example: No Donors Found**

```tsx
<View style={styles.emptyContainer}>
  {/* Icon */}
  <View style={styles.emptyIcon}>
    <Svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth={1.6}>
      <Circle cx="11" cy="11" r="7" />
      <Path d="m20 20-3.5-3.5" />
    </Svg>
    {/* Optional badge overlay */}
    <View style={styles.emptyBadge}>
      <AppText style={styles.emptyBadgeText}>AB−</AppText>
    </View>
  </View>

  {/* Content */}
  <AppText style={styles.emptyTitle}>No AB− donors nearby yet</AppText>
  <AppText style={styles.emptyDescription}>
    AB− is one of the rarest groups in Bangladesh. Try one of these:
  </AppText>

  {/* Suggested actions */}
  <View style={styles.actionList}>
    <Pressable style={styles.actionItem}>
      <View style={styles.actionIcon}>
        {/* Icon SVG */}
      </View>
      <View style={styles.actionContent}>
        <AppText style={styles.actionTitle}>Expand to 25 km</AppText>
        <AppText style={styles.actionSubtitle}>3 AB− donors in range</AppText>
      </View>
    </Pressable>
    {/* More action items... */}
  </View>

  {/* Primary action */}
  <Pressable style={styles.primaryButton}>
    <AppText style={styles.primaryButtonText}>Post a request instead</AppText>
  </Pressable>
</View>
```

**Styles:**

```tsx
emptyContainer: {
  flex: 1,
  alignItems: 'center',
  paddingHorizontal: 28,
  paddingVertical: 40,
  gap: 14,
},
emptyIcon: {
  width: 140,
  height: 140,
  borderRadius: 999,
  backgroundColor: '#FFFFFF',
  borderWidth: 1.5,
  borderColor: '#CBD5E1',
  borderStyle: 'dashed',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
},
emptyBadge: {
  position: 'absolute',
  right: 6,
  top: 10,
  width: 48,
  height: 32,
  borderRadius: 10,
  backgroundColor: colors.primary,
  alignItems: 'center',
  justifyContent: 'center',
},
emptyTitle: {
  fontSize: 20,
  fontWeight: '700',
  color: colors.navy,
  textAlign: 'center',
},
emptyDescription: {
  fontSize: 14,
  color: colors.textSecondary,
  textAlign: 'center',
},
actionList: {
  width: '100%',
  borderRadius: 16,
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  overflow: 'hidden',
},
```

**Common Empty State Scenarios:**

1. **No search results** - Suggest expanding radius, changing filters, or alternative actions
2. **No requests yet** - Show "Create your first request" CTA
3. **No notifications** - Display "You're all caught up" message
4. **No donation history** - Encourage first donation
5. **No matched filters** - Show clear filters button with count without filters

---

## Loading States

Loading states use skeleton screens to indicate that content is being fetched. Skeletons should match the layout of the actual content.

### Design Specifications

**Skeleton Elements:**
- Background color: `#F1F5F9`
- Border radius: Matches the content being loaded
- Animated pulse effect (optional)

**Loading Indicator:**
- 3 animated dots (8x8px each)
- Colors: `#D62839` (primary), `#F3B5BC`, `#FDECEE`
- Text: "Checking donor availability" or relevant message

**Example: Donor List Skeleton**

```tsx
<View style={styles.loadingContainer}>
  {/* Search bar skeleton */}
  <View style={[styles.skeleton, { height: 48, borderRadius: 12 }]} />

  {/* Donor card skeletons */}
  {[1, 2, 3].map((index) => (
    <View key={index} style={styles.cardSkeleton}>
      <View style={styles.cardRow}>
        {/* Avatar skeleton */}
        <View style={[styles.skeleton, { width: 44, height: 44, borderRadius: 999 }]} />

        {/* Content skeletons */}
        <View style={styles.cardContent}>
          <View style={[styles.skeleton, { height: 14, width: '60%' }]} />
          <View style={[styles.skeleton, { height: 12, width: '80%', marginTop: 8 }]} />
          <View style={[styles.skeleton, { height: 20, width: '40%', borderRadius: 999, marginTop: 8 }]} />
        </View>

        {/* Action button skeleton */}
        <View style={[styles.skeleton, { width: 44, height: 44, borderRadius: 12 }]} />
      </View>

      {/* Footer skeleton */}
      <View style={styles.cardFooter}>
        <View style={[styles.skeleton, { height: 12, width: '30%' }]} />
        <View style={[styles.skeleton, { height: 40, width: '50%', borderRadius: 12 }]} />
      </View>
    </View>
  ))}

  {/* Loading indicator */}
  <View style={styles.loadingIndicator}>
    <View style={[styles.dot, { backgroundColor: '#D62839' }]} />
    <View style={[styles.dot, { backgroundColor: '#F3B5BC' }]} />
    <View style={[styles.dot, { backgroundColor: '#FDECEE' }]} />
    <AppText style={styles.loadingText}>Checking donor availability</AppText>
  </View>
</View>
```

**Styles:**

```tsx
skeleton: {
  backgroundColor: '#F1F5F9',
},
cardSkeleton: {
  padding: 16,
  borderRadius: 16,
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  gap: 14,
},
loadingIndicator: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  marginTop: 8,
},
dot: {
  width: 8,
  height: 8,
  borderRadius: 999,
},
loadingText: {
  fontSize: 12,
  color: colors.textSecondary,
  marginLeft: 6,
},
```

**Loading State Best Practices:**

1. Use skeleton screens for initial loads (not spinners)
2. Match skeleton layout to actual content structure
3. Keep skeletons simple - rectangles with appropriate border radius
4. Show loading text only when operation takes >2 seconds
5. Use `aria-busy="true"` for accessibility

---

## Error States

Error states inform users when something goes wrong and provide actionable next steps.

### Design Specifications

**Error Types:**

#### 1. **Network Error / Offline**

**Offline Banner:**
- Background: `#172B4D` (navy)
- Text color: `#FFFFFF`
- Height: auto (padding 10px 20px)
- Icon: WiFi off icon
- Text: "You're offline · showing saved data"

**Error Screen:**
- Icon container: 120px diameter circle
  - Background: `#FEF4E2` (yellow/warning)
  - Icon color: `#8A5A06`
- Warning icon (52x52px)
- Error heading
- Description text
- Primary action button "Try again"
- Secondary action button (optional)
- Error code at bottom (12px font, gray)

```tsx
{/* Offline banner */}
<View style={styles.offlineBanner}>
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={1.8}>
    <Path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18" />
  </Svg>
  <AppText style={styles.offlineBannerText}>You're offline · showing saved data</AppText>
</View>

{/* Error screen */}
<View style={styles.errorContainer}>
  <View style={styles.errorIcon}>
    <Svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="#8A5A06" strokeWidth={1.6}>
      <Path d="M12 9v4M12 17h.01" />
      <Path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    </Svg>
  </View>

  <AppText style={styles.errorTitle}>We couldn't reach donors</AppText>
  <AppText style={styles.errorDescription}>
    Your connection dropped while searching. Your filters are saved — try again when you're back online.
  </AppText>

  <Pressable style={styles.primaryButton} onPress={handleRetry}>
    <AppText style={styles.primaryButtonText}>Try again</AppText>
  </Pressable>

  <Pressable style={styles.secondaryButton}>
    <AppText style={styles.secondaryButtonText}>Call a blood bank</AppText>
  </Pressable>

  <AppText style={styles.errorCode}>
    Error code SRCH-503 · share this with support if it continues
  </AppText>
</View>
```

#### 2. **Empty Filters**

Shows when filters are too restrictive:

```tsx
<View style={styles.emptyFiltersCard}>
  <View style={styles.filterIcon}>
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
      <Path d="M3 5h18M6 12h12M10 19h4" />
    </Svg>
  </View>

  <AppText style={styles.filterTitle}>No donors match these filters</AppText>
  <AppText style={styles.filterDescription}>7 donors are nearby without "Verified only".</AppText>

  <View style={styles.filterPills}>
    <View style={styles.filterPill}>
      <AppText style={styles.filterPillText}>Verified only ✕</AppText>
    </View>
    <View style={styles.filterPill}>
      <AppText style={styles.filterPillText}>Today ✕</AppText>
    </View>
  </View>

  <Pressable style={styles.clearButton}>
    <AppText style={styles.clearButtonText}>Clear filters</AppText>
  </Pressable>
</View>
```

#### 3. **Rate Limit Toast**

Shows when user hits API rate limits:

```tsx
<View style={styles.rateLimitToast}>
  <View style={styles.toastHeader}>
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#FFB4BB" strokeWidth={1.8}>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v5l3 2" />
    </Svg>
    <AppText style={styles.toastTitle}>Request limit reached</AppText>
  </View>

  <AppText style={styles.toastDescription}>
    To protect donors from spam, you can send up to 10 direct requests per hour.
    You can send more at 4:15 PM — or post one public request now.
  </AppText>
</View>
```

**Styles:**

```tsx
offlineBanner: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#172B4D',
  paddingHorizontal: 20,
  paddingVertical: 10,
  gap: 8,
},
offlineBannerText: {
  fontSize: 13,
  color: '#FFFFFF',
},
errorContainer: {
  flex: 1,
  alignItems: 'center',
  paddingHorizontal: 28,
  paddingVertical: 48,
  gap: 14,
},
errorIcon: {
  width: 120,
  height: 120,
  borderRadius: 999,
  backgroundColor: '#FEF4E2',
  alignItems: 'center',
  justifyContent: 'center',
},
errorTitle: {
  fontSize: 20,
  fontWeight: '700',
  color: colors.navy,
  textAlign: 'center',
},
errorDescription: {
  fontSize: 14,
  color: colors.textSecondary,
  textAlign: 'center',
  lineHeight: 20,
},
errorCode: {
  fontSize: 12,
  color: colors.textSecondary,
  textAlign: 'center',
},
rateLimitToast: {
  flexDirection: 'column',
  alignItems: 'flex-start',
  backgroundColor: '#172B4D',
  borderRadius: 16,
  padding: 16,
  gap: 8,
  marginHorizontal: 20,
},
toastHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
},
toastTitle: {
  fontSize: 15,
  fontWeight: '600',
  color: '#FFFFFF',
},
toastDescription: {
  fontSize: 13,
  lineHeight: 19,
  color: '#CBD5E1',
},
```

**Error Handling Best Practices:**

1. Always show what went wrong in simple language
2. Provide actionable next steps
3. Include error codes for support debugging
4. Preserve user input/filters when retrying
5. Use appropriate visual indicators (warning yellow, error red)
6. Consider offline mode - show cached data when possible

---

## Implementation Examples

### Example: Donor List with States

```tsx
import { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';

type LoadingState = 'loading' | 'success' | 'error' | 'empty';

export default function DonorListScreen() {
  const [state, setState] = useState<LoadingState>('loading');
  const [donors, setDonors] = useState([]);

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    setState('loading');
    try {
      const response = await donorsApi.search({ bloodGroup: 'B+', radius: 10 });
      if (response.data.length === 0) {
        setState('empty');
      } else {
        setDonors(response.data);
        setState('success');
      }
    } catch (error) {
      setState('error');
    }
  };

  if (state === 'loading') {
    return <DonorListSkeleton />;
  }

  if (state === 'error') {
    return (
      <ErrorState
        title="We couldn't reach donors"
        description="Your connection dropped while searching."
        onRetry={fetchDonors}
      />
    );
  }

  if (state === 'empty') {
    return (
      <EmptyState
        icon="search"
        title="No B+ donors nearby yet"
        description="Try expanding your search radius"
        actions={[
          { label: 'Expand to 25 km', onPress: () => {} },
          { label: 'Change location', onPress: () => {} },
        ]}
      />
    );
  }

  return (
    <View>
      {donors.map((donor) => (
        <DonorCard key={donor.id} donor={donor} />
      ))}
    </View>
  );
}
```

### Reusable Components

Create these reusable state components in `/src/components/states/`:

1. **`EmptyState.tsx`** - Generic empty state with icon, title, description, and actions
2. **`ErrorState.tsx`** - Generic error state with retry functionality
3. **`SkeletonCard.tsx`** - Skeleton loader for donor cards
4. **`OfflineBanner.tsx`** - Persistent offline indicator
5. **`RateLimitToast.tsx`** - Toast notification for rate limits

---

## Accessibility Considerations

1. Use `aria-busy="true"` on containers during loading
2. Announce state changes to screen readers
3. Ensure error messages are clear and actionable
4. Maintain keyboard navigation in error states
5. Provide text alternatives for all icons
6. Use semantic HTML/accessibility props

---

## Color Reference

**Empty States:**
- Icon background: `#FFFFFF`
- Icon border: `#CBD5E1` (dashed)
- Icon color: `#94A3B8`

**Loading States:**
- Skeleton: `#F1F5F9`
- Loading dots: `#D62839`, `#F3B5BC`, `#FDECEE`

**Error States:**
- Warning background: `#FEF4E2`
- Warning icon: `#8A5A06`
- Offline banner: `#172B4D`
- Toast background: `#172B4D`
- Toast accent: `#FFB4BB`

---

## Related Documentation

- [Design System](./DESIGN_SYSTEM.md) - Complete design system reference
- [Component Library](./COMPONENTS.md) - Reusable UI components
- [API Error Handling](../src/api/errors.ts) - API error types and handling
